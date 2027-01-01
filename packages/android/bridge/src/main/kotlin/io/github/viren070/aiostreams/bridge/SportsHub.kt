package io.github.viren070.aiostreams.bridge

import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

/**
 * LG build: the page's way to the fixtures service on the AIOStreams server's own
 * machine, at `/sports-hub/<server host>/<path>`. The service speaks plain http on its
 * own port, which the page can't ask for itself once the server has told the
 * WebView to use https for that name.
 */
internal object SportsHub {
    private const val PREFIX = "/sports-hub/"
    private const val PORT = 43805
    private const val MAX_BYTES = 8 * 1024 * 1024
    private val HOST = Regex("^[A-Za-z0-9.-]{1,253}$")

    /** Called off the main thread; null for anything else the page asks for. */
    fun answer(request: WebResourceRequest, pageHost: String): WebResourceResponse? {
        val url = request.url
        val path = url.encodedPath ?: return null
        if (url.host != pageHost || !path.startsWith(PREFIX)) return null
        val host = path.removePrefix(PREFIX).substringBefore('/')
        val rest = path.removePrefix(PREFIX).substringAfter('/', "")
        val method = request.method.uppercase()
        if (!HOST.matches(host) || !rest.startsWith("api/v1/") || method !in setOf("GET", "POST")) {
            return failed(400, "Bad Request")
        }
        return try {
            fetch(URL("http://$host:$PORT/$rest" + (url.encodedQuery?.let { "?$it" } ?: "")), method)
        } catch (_: IOException) {
            failed(502, "Bad Gateway")
        }
    }

    private fun fetch(url: URL, method: String): WebResourceResponse {
        val connection = url.openConnection() as HttpURLConnection
        try {
            connection.connectTimeout = 5_000
            connection.readTimeout = 10_000
            connection.instanceFollowRedirects = false
            connection.requestMethod = method
            if (method == "POST") {
                connection.doOutput = true
                connection.setFixedLengthStreamingMode(0)
                connection.outputStream.close()
            }
            val status = connection.responseCode
            // A WebView refuses to be handed a redirect.
            if (status in 300..399) return failed(502, "Bad Gateway")
            val stream = if (status >= 400) connection.errorStream else connection.inputStream
            val body = stream?.use { it.readBytes() } ?: ByteArray(0)
            if (body.size > MAX_BYTES) return failed(502, "Bad Gateway")
            return response(status, connection.responseMessage?.ifEmpty { null } ?: "OK", body, rest = url.path)
        } finally {
            connection.disconnect()
        }
    }

    private fun failed(status: Int, reason: String) = response(status, reason, "{}".toByteArray())

    private fun response(status: Int, reason: String, body: ByteArray, rest: String = ""): WebResourceResponse {
        val logo = status == 200 && rest.endsWith(".png")
        return WebResourceResponse(
            if (logo) "image/png" else "application/json", if (logo) null else "utf-8", status, reason,
            mapOf("Cache-Control" to if (logo) "max-age=86400" else "no-store"), ByteArrayInputStream(body),
        )
    }
}
