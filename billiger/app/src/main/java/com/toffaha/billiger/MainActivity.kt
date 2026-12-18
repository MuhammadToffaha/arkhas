package com.toffaha.billiger

import android.Manifest
import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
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
import org.json.JSONObject
import java.io.File
import java.util.concurrent.Executors

/** 🇩🇪 Billiger — cheapest used items in Germany. UI = assets/www, this class = native bridge "Ad". */
class MainActivity : AppCompatActivity() {
    private lateinit var web: WebView
    private lateinit var renderer: Renderer
    private val io = Executors.newSingleThreadExecutor()

    companion object { @Volatile var instance: MainActivity? = null }

    private val notifPerm = registerForActivityResult(ActivityResultContracts.RequestPermission()) { }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        instance = this
        val root = FrameLayout(this).apply { setBackgroundColor(Color.parseColor("#16181D")) }
        web = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.textZoom = 100
            settings.mediaPlaybackRequiresUserGesture = false
            isVerticalScrollBarEnabled = false
            overScrollMode = WebView.OVER_SCROLL_NEVER
            setBackgroundColor(Color.TRANSPARENT)
            addJavascriptInterface(Bridge(), "Ad")
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(v: WebView, req: WebResourceRequest): Boolean {
                    if (req.url.scheme == "file") return false
                    try { startActivity(Intent(Intent.ACTION_VIEW, req.url)) } catch (e: ActivityNotFoundException) { }
                    return true
                }
            }
        }
        root.addView(web)
        // invisible browser for pages that only show listings after JavaScript (fallback)
        val hidden = WebView(this).apply { visibility = android.view.View.INVISIBLE }
        root.addView(hidden, 0, FrameLayout.LayoutParams(1080, 1920))
        renderer = Renderer(hidden)
        setContentView(root)
        // Android 15 draws edge-to-edge: keep the page out of the status / nav bars.
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, ins ->
            val b = ins.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.ime())
            v.setPadding(b.left, b.top, b.right, b.bottom); WindowInsetsCompat.CONSUMED
        }
        web.loadUrl("file:///android_asset/www/index.html")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                web.evaluateJavascript("App.back()") { r -> if (r != "true") finish() }
            }
        })

        if (Build.VERSION.SDK_INT >= 33) notifPerm.launch(Manifest.permission.POST_NOTIFICATIONS)
        UpdateWorker.schedule(this)
    }

    override fun onResume() { super.onResume(); Prefs.inForeground = true }
    override fun onPause() { super.onPause(); Prefs.inForeground = false }
    override fun onStop() { super.onStop(); UpdateWorker.now(this) }
    override fun onDestroy() { if (instance === this) instance = null; super.onDestroy() }

    fun js(code: String) = runOnUiThread { runCatching { web.evaluateJavascript(code, null) } }
    fun installMsg(m: String) = js("App.onInstallMsg(${JSONObject.quote(m)})")

    private val dataFile get() = File(filesDir, "data.json")

    inner class Bridge {
        @JavascriptInterface fun load(): String = runCatching { dataFile.readText() }.getOrDefault("")

        /** atomic write, so a kid closing the app mid-save never loses the stars */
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

        @JavascriptInterface fun checkUpdate() = io.execute {
            val r = runCatching { Updater.latest() }.getOrNull()
            js("App.onUpdate(${JSONObject.quote(r?.json() ?: "")})")
        }

        @JavascriptInterface fun installUpdate(url: String) = io.execute {
            val ctx = this@MainActivity
            if (!Updater.canInstall(ctx)) {
                installMsg("🔐 فعّل \"تثبيت التطبيقات\" لBilliger وارجع اضغط حدّث"); Updater.askInstallPermission(ctx); return@execute
            }
            try {
                var last = -1
                val f = Updater.download(ctx, url) { p -> val pc = (p * 100).toInt(); if (pc != last) { last = pc; js("App.onProgress($p)") } }
                installMsg("📦 بيتثبت…")
                Updater.install(ctx, f)
            } catch (e: Exception) { installMsg("⚠️ فشل التحميل: ${e.message}") }
        }

        /** Async page fetch (no CORS) for Kleinanzeigen / eBay. Answers via window.__native(id, ok, text). opts: {render, json} */
        @JavascriptInterface fun fetch(id: Int, url: String, opts: String) {
            val o = runCatching { JSONObject(opts) }.getOrDefault(JSONObject())
            val reply = { ok: Boolean, text: String -> js("window.__native($id,$ok,${JSONObject.quote(text)})") }
            if (!url.startsWith("https://")) return reply(false, "bad url")
            if (o.optBoolean("render")) renderer.render(url, o.optString("wait").ifBlank { null }) { ok, html -> reply(ok, html) }
            else Net.pool.execute {
                try { reply(true, Net.get(url, "de", o.optBoolean("json"))) }
                catch (e: Exception) { reply(false, e.message ?: e.javaClass.simpleName) }
            }
        }

        @JavascriptInterface fun copy(text: String) = runOnUiThread {
            val cm = getSystemService(android.content.ClipboardManager::class.java)
            cm.setPrimaryClip(android.content.ClipData.newPlainText("Billiger", text))
        }

        @JavascriptInterface fun openUrl(url: String) = runOnUiThread {
            try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) } catch (e: ActivityNotFoundException) { }
        }
    }
}
