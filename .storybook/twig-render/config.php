<?php
use \Twig\TwigFunction;
use \Twig\TwigFilter;
use TwigRender\Core\Attribute;

$dump = new TwigFunction('dump', function($value) {
    dump($value);
});

$createAttributes = new TwigFunction('create_attribute', function(){
    return new Attribute();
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
        'organisms' => 'resources/components/08-organisms/',
        'primitives' => 'resources/components/primitives/'
    ],
    "functions" => [
        $dump,
        $createAttributes,
    ],
    "filters" => [
        $clean_id,
    ],
];
