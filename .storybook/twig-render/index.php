<?php
require __DIR__.'/vendor/autoload.php';
require './config.php';

use \Twig\Loader\FilesystemLoader;
use \Twig\Environment;

$loader = new FilesystemLoader();

// Namespaces
if(isset($twigConfig['namespaces']) && is_array($twigConfig['namespaces'])) {
    foreach($twigConfig['namespaces'] as $key => $path) {
        $loader->addPath($twigConfig['root'].$path, $key);
    }
}

$twig = new Environment($loader, [
    'debug' => true,
    'cache' => false
]);

// Functions
if(isset($twigConfig['functions']) && is_array($twigConfig['functions'])) {
    foreach($twigConfig['functions'] as $fnc) {
        $twig->addFunction($fnc);
    }
}

// Filters
if(isset($twigConfig['filters']) && is_array($twigConfig['filters'])) {
    foreach($twigConfig['filters'] as $filter) {
        $twig->addFilter($filter);
    }
}

function cors() {
    // Allow from any origin
    if (isset($_SERVER['HTTP_ORIGIN'])) {
        // Decide if the origin in $_SERVER['HTTP_ORIGIN'] is one
        // you want to allow, and if so:
        header("Access-Control-Allow-Origin: {$_SERVER['HTTP_ORIGIN']}");
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Max-Age: 86400');    // cache for 1 day
    }

    // Access-Control headers are received during OPTIONS requests
    if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {

        if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_METHOD']))
            // may also be using PUT, PATCH, HEAD etc
            header("Access-Control-Allow-Methods: GET, POST, OPTIONS");

        if (isset($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']))
            header("Access-Control-Allow-Headers: {$_SERVER['HTTP_ACCESS_CONTROL_REQUEST_HEADERS']}");

        exit(0);
    }
}

cors();

$id = $_REQUEST['id'];
$context = $_REQUEST['context'];
$context = json_decode($context, true);

$template = $twig->render($id, $context);

echo $template;
