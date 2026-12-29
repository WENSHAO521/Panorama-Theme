<?php
/**
 * Builds the code of every journal the way PanoramaPlugin does and writes its scripts to a folder,
 * so that the release workflow can check their syntax. Usage: php .github/check.php OUTPUT_FOLDER
 */
$folder = dirname(__DIR__) . '/journals/';
$out = rtrim($argv[1] ?? '', '/');
$errors = [];
if ($out === '' || (!is_dir($out) && !mkdir($out, 0755, true))) {
    fwrite(STDERR, "Give a folder for the scripts.\n");
    exit(1);
}

$version = simplexml_load_file(dirname(__DIR__) . '/version.xml');
if (!$version || !preg_match('/^\d+\.\d+\.\d+\.\d+$/', (string) $version->release)) {
    $errors[] = 'version.xml: the release is not a number like 1.2.3.0';
}

$saveScripts = function (string $name, string $code) use ($out): int {
    preg_match_all('#<script\b([^>]*)>(.*?)</script>#s', $code, $scripts, PREG_SET_ORDER);
    $count = 0;
    foreach ($scripts as [, $attributes, $script]) {
        if (trim($script) === '' || preg_match('/\btype="(?!text\/javascript|application\/javascript)/', $attributes)) {
            continue;
        }
        file_put_contents("{$out}/{$name}-" . ++$count . (str_contains($attributes, 'module') ? '.mjs' : '.js'), $script);
    }
    return $count;
};

$viewer = file_get_contents($folder . 'viewer.html');
$values = json_decode(file_get_contents($folder . 'viewer.json'), true) ?: [];
$keys = array_keys(array_merge(...array_values($values)));
$journals = 0;
foreach (glob($folder . '*.json') as $file) {
    $name = basename($file, '.json');
    if ($name === 'viewer') {
        continue;
    }
    $design = json_decode(file_get_contents($file), true);
    if (!is_array($design['parts'] ?? null) || !is_file($folder . ($design['base'] ?? '-'))) {
        $errors[] = "{$name}.json: not readable, or its base is missing";
        continue;
    }
    $journals++;
    $base = file($folder . $design['base']);
    $code = '';
    foreach ($design['parts'] as $i => $part) {
        if (is_array($part) && $part[0] + $part[1] > count($base)) {
            $errors[] = "{$name}.json: part {$i} goes past the end of {$design['base']}";
        }
        $code .= is_array($part) ? implode('', array_slice($base, $part[0], $part[1])) : $part;
    }
    if (!$saveScripts($name, $code)) {
        $errors[] = "{$name}: no scripts found";
    }
    if ($missing = array_diff($keys, array_keys($values[$name] ?? []))) {
        $errors[] = "viewer.json: {$name} lacks " . implode(', ', $missing);
        continue;
    }
    $saveScripts("viewer-{$name}", strtr($viewer, $values[$name]));
}

echo "{$journals} journals, " . count(glob("{$out}/*js")) . " scripts\n";
foreach ($errors as $error) {
    fwrite(STDERR, $error . "\n");
}
exit($errors || !$journals ? 1 : 0);
