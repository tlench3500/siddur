"use strict";

var scope = self.registration.scope;
var indexUrl = new URL("index.html", scope).href;
var cachePrefix = "smart-siddur-alcatel:" + scope + ":";
var cacheName = cachePrefix + "b87a4b0313adcc1b";

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(cacheName).then(function (cache) {
    return cache.add(new Request(indexUrl, {cache: "reload"}));
  }).then(function () {
    return self.skipWaiting();
  }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) {
      return key.indexOf(cachePrefix) === 0 && key !== cacheName;
    }).map(function (key) {
      return caches.delete(key);
    }));
  }).then(function () {
    return self.clients.claim();
  }));
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  var url = new URL(request.url);
  url.search = "";
  url.hash = "";
  if (url.href !== scope && url.href !== indexUrl) return;

  event.respondWith(fetch(request).catch(function () {
    return caches.open(cacheName).then(function (cache) {
      return cache.match(indexUrl);
    }).then(function (page) {
      return page || Response.error();
    });
  }));
});
