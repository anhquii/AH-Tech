// Trang đăng nhập, đăng ký: viền ô nhập sáng theo chuột và nút xem mật khẩu
document.querySelectorAll('.glow').forEach(function (box) {
    box.addEventListener('mousemove', function (e) {
        var r = box.getBoundingClientRect();
        box.style.setProperty('--x', (e.clientX - r.left) + 'px');
        box.style.setProperty('--y', (e.clientY - r.top) + 'px');
    });
    box.addEventListener('mouseleave', function () {
        box.style.removeProperty('--x');
        box.style.removeProperty('--y');
    });
});
document.querySelectorAll('.eye').forEach(function (button) {
    button.addEventListener('click', function () {
        var input = button.parentNode.querySelector('input');
        var show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
    });
});
