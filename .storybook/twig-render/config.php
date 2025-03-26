<?php
use \Twig\TwigFunction;
use \Twig\TwigFilter;

$dump = new TwigFunction('dump', function($value) {
    dump($value);
});

$clean_id = new TwigFilter('clean_id', function($value) {
    $value = strtolower($value);
    $value = str_replace(' ', '-', $value);
    $value = str_replace('_', '-', $value);
    $value = str_replace('[', '-', $value);
    $value = str_replace(']', '-', $value);
    $value = preg_replace('/[^A-Za-z0-9\-_]/g', '', $value);
    $value = preg_replace('/\-+/g', '-', $value);
    return $value;
});

$twigConfig = [
    'root' => '../../',
    "namespaces" => [
        'atoms' => 'resources/components/06-atoms/',
        'molecules' => 'resources/components/07-molecules/',
        'organisms' => 'resources/components/08-organisms/'
    ],
    "functions" => [
        $dump,
    ],
    "filters" => [
        $clean_id,
    ],
];
