// Thanh trên: ô tìm và menu tài khoản đều là thẻ <details>. Bấm ra ngoài hoặc bấm Esc thì đóng.
(function () {
    var boxes = document.querySelectorAll('.account details');
    boxes.forEach(function (box) {
        box.addEventListener('toggle', function () {
            var input = box.querySelector('input');
            if (box.open && input) input.focus();
        });
    });
    document.addEventListener('click', function (e) {
        boxes.forEach(function (box) {
            if (!box.contains(e.target) || e.target.closest('[data-close-search]')) box.open = false;
        });
    });
    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        boxes.forEach(function (box) {
            if (!box.open) return;
            box.open = false;
            box.querySelector('summary').focus();
        });
    });
})();
