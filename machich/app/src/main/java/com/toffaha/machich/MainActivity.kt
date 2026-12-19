package com.toffaha.machich

import android.Manifest
import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.speech.RecognizerIntent
import android.speech.tts.TextToSpeech
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.Locale
import java.util.concurrent.Executors

/** 🇩🇪 Mach ich! — German A2 in 30 days. UI = assets/www (HTML/JS), this class = native bridge "Mi". */
class MainActivity : AppCompatActivity() {
    private lateinit var web: WebView
    private val io = Executors.newSingleThreadExecutor()
    private var tts: TextToSpeech? = null
    @Volatile private var ttsReady = false

    companion object { @Volatile var instance: MainActivity? = null }

    private val notifPerm = registerForActivityResult(ActivityResultContracts.RequestPermission()) { }

    /** 🎤 Google speech recognition in German → list of what was heard */
    private val listen = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        val heard = r.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS) ?: arrayListOf()
        js("App.onHeard(${JSONObject.quote(JSONArray(heard).toString())})")
    }

    /** 📸 photo → text (ML Kit, offline) → App.onPhotoText({ok, text, lines}) */
    private var photoUri: Uri? = null
    private val takePhoto = registerForActivityResult(ActivityResultContracts.TakePicture()) { ok ->
        val u = photoUri
        if (ok && u != null) readPhoto(u) else js("App.onPhotoText(${JSONObject.quote(JSONObject().put("ok", false).put("cancel", true).toString())})")
    }
    private val pickPhoto = registerForActivityResult(ActivityResultContracts.PickVisualMedia()) { u ->
        if (u != null) readPhoto(u) else js("App.onPhotoText(${JSONObject.quote(JSONObject().put("ok", false).put("cancel", true).toString())})")
    }
    private fun readPhoto(u: Uri) {
        val reply = { o: JSONObject -> js("App.onPhotoText(${JSONObject.quote(o.toString())})") }
        try {
            val img = com.google.mlkit.vision.common.InputImage.fromFilePath(this, u)
            val rec = com.google.mlkit.vision.text.TextRecognition.getClient(com.google.mlkit.vision.text.latin.TextRecognizerOptions.DEFAULT_OPTIONS)
            rec.process(img)
                .addOnSuccessListener { t ->
                    val lines = JSONArray()
                    t.textBlocks.forEach { b -> b.lines.forEach { l -> lines.put(l.text) } }
                    reply(JSONObject().put("ok", true).put("text", t.text).put("lines", lines))
                }
                .addOnFailureListener { e -> reply(JSONObject().put("ok", false).put("err", e.message ?: "OCR")) }
                .addOnCompleteListener { rec.close() }
        } catch (e: Exception) { reply(JSONObject().put("ok", false).put("err", e.message ?: e.javaClass.simpleName)) }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        instance = this
        val dark = (resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES
        val bars = BarsBg(0, if (dark) 0xFF0D0D0D.toInt() else 0xFFF2F2F2.toInt(), if (dark) 0xFF0D0D0D.toInt() else 0xFFF2F2F2.toInt())
        val root = FrameLayout(this).apply { background = bars }
        web = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.textZoom = 100
            settings.mediaPlaybackRequiresUserGesture = false
            isVerticalScrollBarEnabled = false
            overScrollMode = WebView.OVER_SCROLL_NEVER
            setBackgroundColor(Color.TRANSPARENT)
            addJavascriptInterface(Bridge(), "Mi")
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(v: WebView, req: WebResourceRequest): Boolean {
                    if (req.url.scheme == "file") return false
                    try { startActivity(Intent(Intent.ACTION_VIEW, req.url)) } catch (e: ActivityNotFoundException) { }
                    return true
                }
            }
        }
        root.addView(web)
        setContentView(root)
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, ins ->
            val b = ins.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.ime())
            bars.set(top = b.top)
            v.setPadding(b.left, b.top, b.right, b.bottom); WindowInsetsCompat.CONSUMED
        }
        androidx.core.view.WindowCompat.getInsetsController(window, root).apply { isAppearanceLightStatusBars = !dark; isAppearanceLightNavigationBars = !dark }
        web.loadUrl("file:///android_asset/www/index.html")

        tts = TextToSpeech(this) { st ->
            if (st == TextToSpeech.SUCCESS) {
                val r = tts?.setLanguage(Locale.GERMANY) ?: TextToSpeech.LANG_NOT_SUPPORTED
                ttsReady = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED
            }
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val v = viewer
                if (v != null) { if (v.canGoBack()) v.goBack() else closeViewer(); return }
                web.evaluateJavascript("App.back()") { r -> if (r != "true") finish() }
            }
        })

        if (Build.VERSION.SDK_INT >= 33) notifPerm.launch(Manifest.permission.POST_NOTIFICATIONS)
        UpdateWorker.schedule(this)
        Reminder.schedule(this)
    }

    // ---------- in-app viewer for learning sites (Nicos Weg, VHS, Lingoni, Easy German, Goethe…) ----------
    private val net = Executors.newFixedThreadPool(3)
    private var viewer: WebView? = null
    private var viewerBox: android.widget.LinearLayout? = null

    @android.annotation.SuppressLint("SetJavaScriptEnabled")
    fun openViewer(url: String, title: String) = runOnUiThread {
        val target = Uri.parse(url); if (target.scheme != "https") return@runOnUiThread
        viewer?.let { it.loadUrl(url); return@runOnUiThread }
        val dp = resources.displayMetrics.density
        val ink = Color.parseColor("#023A8C")
        val box = android.widget.LinearLayout(this).apply { orientation = android.widget.LinearLayout.VERTICAL; setBackgroundColor(Color.WHITE); isClickable = true }
        val bar = android.widget.LinearLayout(this).apply {
            orientation = android.widget.LinearLayout.HORIZONTAL; gravity = android.view.Gravity.CENTER_VERTICAL
            setBackgroundColor(ink); setPadding((12 * dp).toInt(), (6 * dp).toInt(), (8 * dp).toInt(), (6 * dp).toInt())
        }
        val name = android.widget.TextView(this).apply {
            text = title; textSize = 16f; setTextColor(Color.WHITE); setTypeface(typeface, android.graphics.Typeface.BOLD)
            maxLines = 1; ellipsize = android.text.TextUtils.TruncateAt.END
        }
        fun barBtn(label: String, click: () -> Unit) = android.widget.TextView(this).apply {
            text = label; textSize = 15f; setTextColor(Color.WHITE); gravity = android.view.Gravity.CENTER
            setPadding((12 * dp).toInt(), 0, (12 * dp).toInt(), 0)
            background = android.graphics.drawable.GradientDrawable().apply { setStroke((1 * dp).toInt(), 0x40FFFFFF); cornerRadius = 8 * dp }
            setOnClickListener { click() }
        }
        val browser = barBtn("Browser") { viewer?.url?.let { u -> runCatching { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(u))) } } }
        val close = barBtn("✕") { closeViewer() }
        val stripe = android.view.View(this).apply { setBackgroundColor(Color.parseColor("#60A5FA")) }
        val prog = android.widget.ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply { max = 100 }
        val w = WebView(this).apply {
            settings.javaScriptEnabled = true; settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = true; settings.loadWithOverviewMode = true; settings.useWideViewPort = true
            webViewClient = object : android.webkit.WebViewClient() {
                override fun shouldOverrideUrlLoading(v: WebView, req: android.webkit.WebResourceRequest): Boolean {
                    val s = req.url.scheme ?: ""
                    if (s == "https" || s == "http") return false
                    runCatching { startActivity(Intent(Intent.ACTION_VIEW, req.url)) }   // app links (intent:, market:, mailto:)
                    return true
                }
            }
            webChromeClient = object : android.webkit.WebChromeClient() {
                override fun onProgressChanged(v: WebView, p: Int) { prog.progress = p; prog.visibility = if (p >= 100) android.view.View.GONE else android.view.View.VISIBLE }
            }
        }
        val lp = { wd: Int, h: Int -> android.widget.LinearLayout.LayoutParams(wd, h) }
        bar.addView(name, android.widget.LinearLayout.LayoutParams(0, android.view.ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        bar.addView(browser, lp(android.view.ViewGroup.LayoutParams.WRAP_CONTENT, (36 * dp).toInt()))
        bar.addView(android.view.View(this), lp((8 * dp).toInt(), 1))
        bar.addView(close, lp((44 * dp).toInt(), (36 * dp).toInt()))
        box.addView(bar, lp(android.view.ViewGroup.LayoutParams.MATCH_PARENT, (52 * dp).toInt()))
        box.addView(stripe, lp(android.view.ViewGroup.LayoutParams.MATCH_PARENT, (3 * dp).toInt()))
        box.addView(prog, lp(android.view.ViewGroup.LayoutParams.MATCH_PARENT, (3 * dp).toInt()))
        box.addView(w, android.widget.LinearLayout.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f))
        (web.parent as android.widget.FrameLayout).addView(box, android.widget.FrameLayout.LayoutParams(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.MATCH_PARENT))
        viewer = w; viewerBox = box
        w.loadUrl(url)
    }
    fun closeViewer() = runOnUiThread {
        val w = viewer ?: return@runOnUiThread
        w.stopLoading(); w.loadUrl("about:blank")
        (viewerBox?.parent as? android.widget.FrameLayout)?.removeView(viewerBox)
        w.destroy(); viewer = null; viewerBox = null
    }

    override fun onResume() { super.onResume(); Prefs.inForeground = true }
    override fun onPause() { super.onPause(); Prefs.inForeground = false; tts?.stop() }
    override fun onStop() { super.onStop(); UpdateWorker.now(this) }
    override fun onDestroy() { tts?.shutdown(); if (instance === this) instance = null; super.onDestroy() }

    fun js(code: String) = runOnUiThread { runCatching { web.evaluateJavascript(code, null) } }
    fun installMsg(m: String) = js("App.onInstallMsg(${JSONObject.quote(m)})")

    private val dataFile get() = File(filesDir, "data.json")

    inner class Bridge {
        @JavascriptInterface fun load(): String = runCatching { dataFile.readText() }.getOrDefault("")

        /** atomic write — progress never lost */
        @JavascriptInterface fun save(json: String) {
            synchronized(this) {
                val tmp = File(filesDir, "data.tmp")
                tmp.writeText(json)
                if (!tmp.renameTo(dataFile)) { dataFile.writeText(json); tmp.delete() }
            }
        }

        @JavascriptInterface fun version(): String = BuildConfig.VERSION_NAME
        @JavascriptInterface fun versionCode(): Int = BuildConfig.VERSION_CODE
        @JavascriptInterface fun getPref(k: String, d: String): String = Prefs.get(this@MainActivity, k, d)
        @JavascriptInterface fun setPref(k: String, v: String) = Prefs.set(this@MainActivity, k, v)

        /** 🔊 German voice. rate 1.0 normal, 0.7 slow */
        @JavascriptInterface fun speak(text: String, rate: Float) = runOnUiThread {
            if (!ttsReady) { js("App.toast('🔇 Install German voice: Settings → Text-to-speech')"); return@runOnUiThread }
            tts?.setSpeechRate(rate)
            tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "u")
        }
        @JavascriptInterface fun stopSpeak() = runOnUiThread { tts?.stop() }
        @JavascriptInterface fun hasVoice(): Boolean = ttsReady

        /** 🎤 speak German — result comes back to App.onHeard */
        @JavascriptInterface fun listen(prompt: String) = runOnUiThread {
            val i = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "de-DE")
                putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
                putExtra(RecognizerIntent.EXTRA_PROMPT, prompt)
            }
            try { listen.launch(i) } catch (e: ActivityNotFoundException) { js("App.toast('🎤 No speech service — install Google app')"); js("App.onHeard('[]')") }
        }

        @JavascriptInterface fun checkUpdate() = io.execute {
            val r = runCatching { Updater.latest() }.getOrNull()
            js("App.onUpdate(${JSONObject.quote(r?.json() ?: "")})")
        }

        @JavascriptInterface fun installUpdate(url: String) = io.execute {
            val ctx = this@MainActivity
            if (!Updater.canInstall(ctx)) {
                installMsg("🔐 Allow \"Install apps\" for Mach ich! then tap Update again"); Updater.askInstallPermission(ctx); return@execute
            }
            try {
                var last = -1
                val f = Updater.download(ctx, url) { p -> val pc = (p * 100).toInt(); if (pc != last) { last = pc; js("App.onProgress($p)") } }
                installMsg("📦 Installing…")
                Updater.install(ctx, f)
            } catch (e: Exception) { installMsg("⚠️ Download failed: ${e.message}") }
        }

        @JavascriptInterface fun openInApp(url: String, title: String) = openViewer(url, title)
        /** Example sentences: GET from the Tatoeba API only; answer comes back via App.onHttp(id, body|null). */
        @JavascriptInterface fun httpGet(id: String, url: String) {
            if (!url.startsWith("https://api.tatoeba.org/") && !url.startsWith("https://api.mymemory.translated.net/")) { js("App.onHttp(${JSONObject.quote(id)}, null)"); return }
            net.execute {
                val body = runCatching {
                    val c = java.net.URL(url).openConnection() as java.net.HttpURLConnection
                    c.connectTimeout = 10000; c.readTimeout = 15000
                    c.setRequestProperty("User-Agent", "MachIch-Android (github.com/MuhammadToffaha/arkhas)")
                    c.setRequestProperty("Accept", "application/json")
                    try { if (c.responseCode in 200..299) c.inputStream.bufferedReader().use { it.readText() } else null } finally { c.disconnect() }
                }.getOrNull()
                js("App.onHttp(${JSONObject.quote(id)}, ${if (body == null) "null" else JSONObject.quote(body)})")
            }
        }
        /** POST for the smart correction (LanguageTool public API only). */
        @JavascriptInterface fun httpPost(id: String, url: String, body: String) {
            if (!url.startsWith("https://api.languagetool.org/")) { js("App.onHttp(${JSONObject.quote(id)}, null)"); return }
            net.execute {
                val res = runCatching {
                    val c = java.net.URL(url).openConnection() as java.net.HttpURLConnection
                    c.connectTimeout = 10000; c.readTimeout = 20000; c.requestMethod = "POST"; c.doOutput = true
                    c.setRequestProperty("User-Agent", "MachIch-Android (github.com/MuhammadToffaha/arkhas)")
                    c.setRequestProperty("Content-Type", "application/x-www-form-urlencoded; charset=utf-8")
                    c.setRequestProperty("Accept", "application/json")
                    c.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
                    try { if (c.responseCode in 200..299) c.inputStream.bufferedReader().use { it.readText() } else null } finally { c.disconnect() }
                }.getOrNull()
                js("App.onHttp(${JSONObject.quote(id)}, ${if (res == null) "null" else JSONObject.quote(res)})")
            }
        }
        /** 📸 src = "camera" | "gallery" — text comes back to App.onPhotoText */
        @JavascriptInterface fun photoText(src: String) = runOnUiThread {
            val gallery = { pickPhoto.launch(androidx.activity.result.PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
            if (src == "gallery") { gallery(); return@runOnUiThread }
            try {
                val dir = File(cacheDir, "photos").apply { mkdirs(); listFiles()?.forEach { it.delete() } }
                val f = File(dir, "words-${System.currentTimeMillis()}.jpg")
                val u = androidx.core.content.FileProvider.getUriForFile(this@MainActivity, "$packageName.photos", f)
                photoUri = u
                takePhoto.launch(u)
            } catch (e: Exception) { gallery() }
        }

        @JavascriptInterface fun openUrl(url: String) = runOnUiThread {
            try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) } catch (e: ActivityNotFoundException) { }
        }
    }
}
