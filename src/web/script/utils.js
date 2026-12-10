/*
    Utils.js

    This script holds utilities function that is commonly use
    across components

*/

function abbreviateNumber(value) {
    var newValue = value;
    var suffixes = ["", "k", "m", "b", "t"];
    var suffixNum = 0;
    while (newValue >= 1000 && suffixNum < suffixes.length - 1) {
        newValue /= 1000;
        suffixNum++;
    }
    if (value > 1000){
        newValue = newValue.toFixed(2);
    }
    
    return newValue + suffixes[suffixNum];
}

Object.defineProperty(String.prototype, 'capitalize', {
    value: function() {
        return this.charAt(0).toUpperCase() + this.slice(1);
    },
    enumerable: false
});

// Dynamic-route prefix support: when the panel is served behind a prefix
// (e.g. /_proxy), absolute /api and /script URLs must carry that prefix so
// the gateway's dynamic-route handler can match them. This is set in
// index.html before any script loads; on direct access it is empty.
(function(){
    function prefix(){ return window.__ZORAXY_PREFIX__ || ""; }
    function apply(url){
        if (typeof url !== "string") return url;
        if (!prefix()) return url;
        // Only prefix root-relative URLs, and avoid double-prefixing.
        if (url.charAt(0) === "/" && url.indexOf(prefix() + "/") !== 0) {
            return prefix() + url;
        }
        return url;
    }
    // jQuery AJAX (covers $.get / $.post / $.ajax / $.cjax)
    if (window.jQuery && $.ajaxPrefilter) {
        $.ajaxPrefilter(function(options){
            if (typeof options.url === "string") options.url = apply(options.url);
        });
    }
    // Native fetch (used by cert upload)
    if (window.fetch) {
        var _fetch = window.fetch;
        window.fetch = function(input, init){
            if (typeof input === "string") input = apply(input);
            else if (input && input.url && typeof input.url === "string") {
                input = new Request(apply(input.url), input);
            }
            return _fetch.call(window, input, init);
        };
    }
    window.__zpApply = apply;
})();

//Add a new function to jquery for ajax override with csrf token injected
$.cjax = function(payload){
    let requireTokenMethod = ["POST", "PUT", "DELETE"];
    if (requireTokenMethod.includes(payload.method) || requireTokenMethod.includes(payload.type)){
        //csrf token is required
        let csrfToken = document.getElementsByTagName("meta")["zoraxy.csrf.Token"].getAttribute("content");
        payload.headers = {
            "X-CSRF-Token": csrfToken,
        }
    }

    $.ajax(payload);
}