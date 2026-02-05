<?php
class Cache {
    private $file;
    private $ttl;

    public function __construct($file = 'cache.json', $ttl = 30) {
        $this->file = $file;
        $this->ttl = $ttl;
    }

    public function get() {
        if (!file_exists($this->file)) return null;
        $data = json_decode(file_get_contents($this->file), true);
        if (time() - $data['time'] > $this->ttl) return null;
        return $data['value'];
    }

    public function set($value) {
        file_put_contents($this->file, json_encode([
            'time' => time(),
            'value' => $value
        ]));
    }
}