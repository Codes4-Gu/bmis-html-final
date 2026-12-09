// site.js · small interactive touches for the BMIS Final site
// Author: Christopher Mitchell

(function () {
    var reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Fade sections in as they scroll into view
    var sections = document.querySelectorAll('.statement, .section, .videos');
    if (!reduceMotion && 'IntersectionObserver' in window) {
        sections.forEach(function (el) { el.classList.add('reveal'); });
        var revealer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        sections.forEach(function (el) { revealer.observe(el); });
    }

    // 2. Grow the chart bars and count up the percentage
    var chart = document.querySelector('.chart');
    if (chart && !reduceMotion && 'IntersectionObserver' in window) {
        var bars = chart.querySelectorAll('.bar');
        bars.forEach(function (bar) {
            bar.dataset.width = bar.style.width;
            bar.style.width = '0';
        });
        var count = document.querySelector('.count');
        if (count) { count.textContent = '0'; }

        var chartWatcher = new IntersectionObserver(function (entries) {
            if (!entries[0].isIntersecting) { return; }
            chartWatcher.disconnect();
            bars.forEach(function (bar) { bar.style.width = bar.dataset.width; });
            if (count) {
                var target = parseInt(count.dataset.to, 10);
                var start = null;
                function step(time) {
                    if (start === null) { start = time; }
                    var progress = Math.min((time - start) / 1200, 1);
                    count.textContent = Math.round(target * progress);
                    if (progress < 1) { requestAnimationFrame(step); }
                }
                requestAnimationFrame(step);
            }
        }, { threshold: 0.4 });
        chartWatcher.observe(chart);
    }

    // 3. Copy buttons on the example prompts
    document.querySelectorAll('.prompts li').forEach(function (item) {
        var text = item.textContent.trim().replace(/^“|”$/g, '');
        var button = document.createElement('button');
        button.className = 'copy-btn';
        button.type = 'button';
        button.textContent = 'Copy';
        button.addEventListener('click', function () {
            function done() {
                button.textContent = 'Copied!';
                button.classList.add('copied');
                setTimeout(function () {
                    button.textContent = 'Copy';
                    button.classList.remove('copied');
                }, 1500);
            }
            if (navigator.clipboard) {
                navigator.clipboard.writeText(text).then(done, function () {});
            }
        });
        item.appendChild(button);
    });

    // 4. Back-to-top button
    var toTop = document.createElement('button');
    toTop.id = 'to-top';
    toTop.type = 'button';
    toTop.setAttribute('aria-label', 'Back to top');
    toTop.innerHTML = '&uarr;';
    toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    document.body.appendChild(toTop);
    window.addEventListener('scroll', function () {
        toTop.classList.toggle('show', window.scrollY > 400);
    });
})();
