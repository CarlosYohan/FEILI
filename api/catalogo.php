<?php
/**
 * FEILI · Proxy del catálogo
 * Única fuente: Google Sheets (CSV publicado / compartido).
 * Sin respaldo local: hoja vacía o error → lista vacía.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=30');
header('X-Content-Type-Options: nosniff');

$config = require __DIR__ . '/config-catalogo.php';
$cacheFile = sys_get_temp_dir() . '/feili_catalogo_v3_cache.json';
$cacheTtl = (int)($config['cache_seconds'] ?? 30);

if ($cacheTtl > 0 && is_file($cacheFile) && (time() - filemtime($cacheFile)) < $cacheTtl) {
    readfile($cacheFile);
    exit;
}

function feili_fetch_csv(string $url): string {
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT => 25,
            CURLOPT_USERAGENT => 'FEILI-Catalog/3.0',
        ]);
        $body = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        curl_close($ch);
        if ($body === false || $code < 200 || $code >= 300) {
            throw new RuntimeException($err ?: ('HTTP ' . $code . ' al leer Google Sheets'));
        }
        return $body;
    }
    $ctx = stream_context_create([
        'http' => ['timeout' => 25, 'header' => "User-Agent: FEILI-Catalog/3.0\r\n"],
    ]);
    $body = @file_get_contents($url, false, $ctx);
    if ($body === false) {
        throw new RuntimeException('No se pudo descargar el CSV de Google Sheets');
    }
    return $body;
}

function feili_truthy($v): bool {
    $s = strtolower(trim((string)$v));
    return in_array($s, ['1', 'si', 'sí', 'yes', 'true', 'x'], true);
}

function feili_parse_csv(string $raw): array {
    if (strncmp($raw, "\xEF\xBB\xBF", 3) === 0) {
        $raw = substr($raw, 3);
    }
    $lines = preg_split("/\r\n|\n|\r/", $raw);
    $lines = array_values(array_filter($lines, fn($l) => trim($l) !== ''));
    if (count($lines) < 2) {
        return []; // solo encabezados o vacío
    }
    $header = array_map(fn($h) => trim($h), str_getcsv(array_shift($lines)));
    $col = function (string $name) use ($header) {
        $i = array_search($name, $header, true);
        return $i === false ? null : $i;
    };
    $idI = $col('id');
    $nomI = $col('nombre');
    if ($idI === null || $nomI === null) {
        throw new RuntimeException('La hoja debe tener columnas id y nombre en la fila 1');
    }
    $map = [
        'categoria' => $col('categoria'),
        'codigo' => $col('codigo'),
        'descripcion' => $col('descripcion'),
        'imagen' => $col('imagen'),
        'precio' => $col('precio'),
        'moneda' => $col('moneda'),
        'unidad' => $col('unidad'),
        'disponible' => $col('disponible'),
        'destacado' => $col('destacado'),
        'paginaFuente' => $col('paginaFuente'),
        'activo' => $col('activo'),
        'notas' => $col('notas'),
    ];
    $products = [];
    foreach ($lines as $line) {
        $row = str_getcsv($line);
        $id = trim((string)($row[$idI] ?? ''));
        $nombre = trim((string)($row[$nomI] ?? ''));
        if ($id === '' || $nombre === '') {
            continue;
        }
        $get = function ($key) use ($map, $row) {
            $i = $map[$key];
            if ($i === null) return '';
            return trim((string)($row[$i] ?? ''));
        };
        $activo = $get('activo');
        if ($activo !== '' && !feili_truthy($activo)) {
            continue;
        }
        $pagina = $get('paginaFuente');
        $products[] = [
            'id' => $id,
            'nombre' => $nombre,
            'categoria' => $get('categoria'),
            'codigo' => $get('codigo'),
            'descripcion' => $get('descripcion'),
            'imagen' => $get('imagen'),
            'precio' => $get('precio'),
            'moneda' => $get('moneda') !== '' ? $get('moneda') : 'USD',
            'unidad' => $get('unidad') !== '' ? $get('unidad') : 'unidad',
            'disponible' => $get('disponible') !== '' ? $get('disponible') : 'consultar',
            'destacado' => feili_truthy($get('destacado')),
            'paginaFuente' => is_numeric($pagina) ? (int)$pagina : $pagina,
            'activo' => true,
            'notas' => $get('notas'),
        ];
    }
    return $products;
}

try {
    $url = trim((string)($config['sheets_csv_url'] ?? ''));
    if ($url === '') {
        throw new RuntimeException('Falta sheets_csv_url en config-catalogo.php');
    }
    $raw = feili_fetch_csv($url);
    $products = feili_parse_csv($raw);
    $payload = [
        'ok' => true,
        'source' => 'sheets',
        'count' => count($products),
        'products' => $products,
    ];
    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($cacheTtl > 0) {
        @file_put_contents($cacheFile, $json);
    }
    echo $json;
} catch (Throwable $e) {
    // Error de red o permisos: catálogo vacío (sin datos locales)
    $payload = [
        'ok' => false,
        'source' => 'sheets',
        'count' => 0,
        'products' => [],
        'message' => $e->getMessage(),
    ];
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
}
