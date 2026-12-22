(function () {
    'use strict';

    var initialized = false;

    function initCertificateViewer() {
        var grid = document.querySelector('.certs-grid');
        if (!grid || grid.dataset.viewerReady === '1') return;

        var modal = document.getElementById('certificateViewer');
        if (!modal || !window.bootstrap || !window.bootstrap.Modal) return;

        grid.dataset.viewerReady = '1';

        var title = document.getElementById('certificateViewerTitle');
        var controls = modal.querySelector('.cert-viewer__controls');
        var stage = modal.querySelector('.cert-viewer__stage');
        var image = modal.querySelector('.cert-viewer__image');
        var zoomLevel = modal.querySelector('[data-cert-zoom-level]');
        var zoomOutButton = controls.querySelector('[data-cert-zoom="out"]');
        var zoomResetButton = controls.querySelector('[data-cert-zoom="reset"]');
        var zoomInButton = controls.querySelector('[data-cert-zoom="in"]');
        var modalApi = window.bootstrap.Modal.getOrCreateInstance(modal, {
            backdrop: true,
            keyboard: true,
            focus: true
        });

        var MIN = 1, MAX = 5, STEP = 0.5;
        var scale = 1;
        var offsetX = 0;
        var offsetY = 0;
        var opener = null;

        // ponteiro único (arrastar) e duplo (pinça)
        var pointers = new Map();
        var dragOrigin = null;
        var pinchStart = null;

        function render() {
            image.style.transform = 'translate(' + offsetX + 'px, ' + offsetY + 'px) scale(' + scale + ')';
            image.classList.toggle('is-zoomed', scale > 1);
            if (zoomLevel) zoomLevel.textContent = Math.round(scale * 100) + '%';
        }

        function zoomTo(nextScale, anchorX, anchorY) {
            var bounded = Math.min(MAX, Math.max(MIN, nextScale));
            if (bounded === scale) return;
            if (anchorX !== undefined && anchorY !== undefined) {
                var ratio = bounded / scale;
                offsetX = anchorX - (anchorX - offsetX) * ratio;
                offsetY = anchorY - (anchorY - offsetY) * ratio;
            }
            scale = bounded;
            if (scale === 1) {
                offsetX = 0;
                offsetY = 0;
            }
            render();
        }

        function resetZoom() {
            scale = 1;
            offsetX = 0;
            offsetY = 0;
            render();
        }

        function stageAnchor(event) {
            var rect = stage.getBoundingClientRect();
            return {
                x: event.clientX - rect.left - rect.width / 2,
                y: event.clientY - rect.top - rect.height / 2
            };
        }

        if (!initialized) {
            initialized = true;

            zoomOutButton.addEventListener('click', function () { zoomTo(scale - STEP); });
            zoomResetButton.addEventListener('click', resetZoom);
            zoomInButton.addEventListener('click', function () { zoomTo(scale + STEP); });

            // duplo clique: alterna entre 1x e 2.5x
            stage.addEventListener('dblclick', function (event) {
                if (scale > 1) {
                    resetZoom();
                } else {
                    var a = stageAnchor(event);
                    zoomTo(2.5, a.x, a.y);
                }
            });

            modal.addEventListener('shown.bs.modal', function () { zoomInButton.focus(); });
            modal.addEventListener('hidden.bs.modal', function () {
                image.removeAttribute('src');
                if (opener && opener.isConnected) opener.focus();
            });

            modal.addEventListener('keydown', function (event) {
                if (event.key === 'Escape') {
                    event.preventDefault();
                    modalApi.hide();
                    return;
                }
                if (event.key === '+' || event.key === '=') zoomTo(scale + STEP);
                if (event.key === '-') zoomTo(scale - STEP);
                if (event.key === 'Home' || event.key === '0') resetZoom();
                if (scale > 1 && event.key.indexOf('Arrow') === 0) {
                    var step = 40;
                    if (event.key === 'ArrowLeft') offsetX += step;
                    if (event.key === 'ArrowRight') offsetX -= step;
                    if (event.key === 'ArrowUp') offsetY += step;
                    if (event.key === 'ArrowDown') offsetY -= step;
                    render();
                }
            });

            // zoom com a roda do mouse
            stage.addEventListener('wheel', function (event) {
                if (!modal.classList.contains('show')) return;
                event.preventDefault();
                var a = stageAnchor(event);
                zoomTo(scale + (event.deltaY < 0 ? 0.25 : -0.25), a.x, a.y);
            }, { passive: false });

            // arrastar (1 ponteiro) e pinça (2 ponteiros)
            stage.addEventListener('pointerdown', function (event) {
                if (event.button !== 0) return;
                pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
                stage.setPointerCapture(event.pointerId);

                if (pointers.size === 1) {
                    dragOrigin = { x: event.clientX, y: event.clientY, offsetX: offsetX, offsetY: offsetY };
                    pinchStart = null;
                } else if (pointers.size === 2) {
                    var pts = Array.from(pointers.values());
                    pinchStart = {
                        dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
                        scale: scale,
                        cx: (pts[0].x + pts[1].x) / 2,
                        cy: (pts[0].y + pts[1].y) / 2,
                        offsetX: offsetX,
                        offsetY: offsetY
                    };
                    dragOrigin = null;
                }
            });

            stage.addEventListener('pointermove', function (event) {
                if (!pointers.has(event.pointerId)) return;
                pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

                if (pointers.size === 2 && pinchStart) {
                    var pts = Array.from(pointers.values());
                    var dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
                    var ratio = dist / pinchStart.dist;
                    scale = Math.min(MAX, Math.max(MIN, pinchStart.scale * ratio));
                    if (scale === 1) {
                        offsetX = 0;
                        offsetY = 0;
                    } else {
                        var cx = (pts[0].x + pts[1].x) / 2;
                        var cy = (pts[0].y + pts[1].y) / 2;
                        offsetX = pinchStart.offsetX + (cx - pinchStart.cx);
                        offsetY = pinchStart.offsetY + (cy - pinchStart.cy);
                    }
                    render();
                    return;
                }

                if (!dragOrigin) return;
                offsetX = dragOrigin.offsetX + event.clientX - dragOrigin.x;
                offsetY = dragOrigin.offsetY + event.clientY - dragOrigin.y;
                render();
            });

            function finishPointer(event) {
                pointers.delete(event.pointerId);
                if (pointers.size < 2) pinchStart = null;
                if (pointers.size === 1) {
                    var pid = Array.from(pointers.keys())[0];
                    var p = pointers.get(pid);
                    dragOrigin = { x: p.x, y: p.y, offsetX: offsetX, offsetY: offsetY };
                } else if (pointers.size === 0) {
                    dragOrigin = null;
                }
            }

            stage.addEventListener('pointerup', finishPointer);
            stage.addEventListener('pointercancel', finishPointer);
        }

        grid.addEventListener('click', function (event) {
            var trigger = event.target.closest('.cert-preview');
            if (!trigger) return;

            var preview = trigger.querySelector('.cert-img');
            if (!preview) return;

            opener = trigger;
            title.textContent = preview.alt;
            image.src = preview.currentSrc || preview.src;
            image.alt = preview.alt;
            resetZoom();
            modalApi.show();
        });
    }

    document.addEventListener('DOMContentLoaded', initCertificateViewer);
    document.addEventListener('portfolio:rendered', initCertificateViewer);
})();
