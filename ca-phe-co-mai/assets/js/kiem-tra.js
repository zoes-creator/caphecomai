(function () {
  var bat = true;
  var choPhepChuyenHuong = true;
  var urlChuyenHuong = 'about:blank';
  var dem = 0;

  function coDevTools() {
    try {
      if (!window.outerWidth || !window.innerWidth) return false;
      var ngang = Math.abs(window.outerWidth - window.innerWidth) > 160;
      var doc = Math.abs(window.outerHeight - window.innerHeight) > 160;
      if (ngang || doc) return true;
      var size = window.outerWidth / window.innerWidth;
      if (size > 1.02 || size < 0.98) return true;
      return false;
    } catch (e) {
      return false;
    }
  }

  function tamThoiKhung() {
    var batDau = Date.now();
    while (Date.now() - batDau < 220) {}
  }

  function chup() {
    if (!bat) return;
    if (!coDevTools()) return;

    dem += 1;
    try {
      Function('debugger')();
    } catch (e) {}

    if (dem >= 3 && choPhepChuyenHuong) {
      window.location.href = urlChuyenHuong;
      return;
    }
    if (dem >= 2) tamThoiKhung();
  }

  if (!bat) return;

  setInterval(chup, 700);
  window.addEventListener('resize', chup);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
      chup();
    }
  });
})();
