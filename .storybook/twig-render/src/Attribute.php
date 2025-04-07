<?php

namespace TwigRender\Core;
use \Twig\Markup;

class Attribute {
    public $classes;
    public $attributes;

    function __construct()
    {
        $this->classes = [];
        $this->attributes = [];
    }

    public function addClass(array $classes = [])
    {
        $this->classes = array_merge($this->classes, $classes);

        return $this;
    }

    public function removeClass(string $class = '')
    {
        $this->classes = array_filter($this->classes, function($el) use($class) {
            return $el !== $class;
        });

        return $this;
    }

    public function hasClass(string $class = '')
    {
        return in_array($class, $this->classes);
    }

    public function setAttribute(string $key = '', string $value = '') {
        $this->attributes[$key] = $value;

        return $this;
    }

    public function removeAttribute(string $key = '') {
        unset($this->attributes[$key]);

        return $this;
    }

    function __toString()
    {
        $classes = sprintf('%s="%s"', 'class', trim(implode(' ', $this->classes)));

        $attributes = [$classes];
        foreach($this->attributes as $key => $value) {
            $attributes[] = sprintf('%s=%s', $key, $value);
        }

        $out = implode(' ', $attributes);
        if(!empty($out)) {
            $out = ' '.$out;
        }

        return $out;
    }
}
