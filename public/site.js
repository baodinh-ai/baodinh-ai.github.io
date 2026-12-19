/*
 * JavaScript duy nhất của site (SPEC: "JavaScript chỉ thêm bộ lọc, nút chuyển theme và nút copy code"; thêm phần in đậm mục đang đọc trong mục lục).
 * Mọi trang đã đọc được đầy đủ khi tắt JavaScript; file này chỉ thêm tương tác.
 * Theme được đặt sớm bằng đoạn script nhỏ trong <head> (xem components/site-shell.tsx) để không nhấp nháy.
 */
;(function () {
  'use strict'

  var root = document.documentElement
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null

  function storedTheme() {
    try {
      var value = localStorage.getItem('theme')
      return value === 'light' || value === 'dark' ? value : null
    } catch {
      return null
    }
  }

  var transitionTimer
  function applyTheme(theme) {
    var dark = theme === 'dark'
    // Chỉ khi đổi theme lúc đang xem mới cho cảnh rừng chuyển ngày/đêm (lần tải trang thì không).
    root.classList.add('theme-changing')
    clearTimeout(transitionTimer)
    transitionTimer = setTimeout(function () {
      root.classList.remove('theme-changing')
    }, 1400)
    root.classList.toggle('dark', dark)
    root.style.colorScheme = dark ? 'dark' : 'light'
  }

  function currentTheme() {
    return storedTheme() || (media && media.matches ? 'dark' : 'light')
  }

  /* ---------------- Nút đổi theme ---------------- */
  function initThemeToggle() {
    var buttons = document.querySelectorAll('[data-theme-toggle]')
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        var next = currentTheme() === 'dark' ? 'light' : 'dark'
        try {
          localStorage.setItem('theme', next)
        } catch {
          // Trình duyệt chặn localStorage (chế độ riêng tư): vẫn đổi theme cho trang hiện tại.
        }
        applyTheme(next)
      })
    }
    // Chưa chọn theme thủ công thì đi theo hệ thống, kể cả khi hệ thống đổi lúc đang đọc.
    if (media) {
      var onChange = function () {
        if (!storedTheme()) applyTheme(media.matches ? 'dark' : 'light')
      }
      if (media.addEventListener) media.addEventListener('change', onChange)
      else if (media.addListener) media.addListener(onChange)
    }
  }

  /* ---------------- Nút EN / VI trên header ---------------- */
  // Chỉ hiện khi trang có bản dịch: link lấy từ <link rel="alternate" hreflang> trong <head>.
  function initLangToggle() {
    var toggle = document.querySelector('[data-lang-toggle]')
    if (!toggle) return
    // <html lang> luôn là en (giao diện chỉ có tiếng Anh), nên nhận ra bản đang xem bằng đường dẫn.
    var links = toggle.querySelectorAll('[data-lang]')
    for (var i = 0; i < links.length; i++) {
      var code = links[i].getAttribute('data-lang')
      var alt = document.querySelector('link[rel="alternate"][hreflang="' + code + '"]')
      if (!alt) return
      var target = new URL(alt.getAttribute('href'), location.href).pathname
      links[i].setAttribute('href', target)
      if (target === location.pathname) links[i].setAttribute('aria-current', 'true')
    }
    toggle.hidden = false
  }

  /* ---------------- Nút sao chép code ---------------- */
  function initCopyButtons() {
    var buttons = document.querySelectorAll('[data-copy-code]')
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function (event) {
        var button = event.currentTarget
        var block = button.closest('.code-block')
        var code = block && block.querySelector('pre code')
        if (!code || !navigator.clipboard) return
        var lines = code.querySelectorAll('[data-line]')
        var text = ''
        if (lines.length) {
          var parts = []
          for (var j = 0; j < lines.length; j++) parts.push(lines[j].textContent)
          text = parts.join('\n')
        } else {
          text = code.textContent
        }
        var label = button.getAttribute('data-label')
        navigator.clipboard.writeText(text).then(function () {
          button.textContent = button.getAttribute('data-label-done')
          clearTimeout(button._timer)
          button._timer = setTimeout(function () {
            button.textContent = label
          }, 2000)
        })
      })
    }
  }

  /* ---------------- Bộ lọc trang Bài viết ---------------- */
  function initWritingFilter() {
    var filter = document.querySelector('[data-writing-filter]')
    if (!filter) return
    var list = document.querySelector('[data-writing-list]')
    var items = list ? list.querySelectorAll('[data-type]') : []
    var status = filter.querySelector('[data-filter-status]')
    var count = filter.querySelector('[data-filter-count]')
    var clear = filter.querySelector('[data-filter-clear]')
    var empty = document.querySelector('[data-writing-empty]')
    var template = status ? status.getAttribute('data-template') : ''
    var typeButtons = filter.querySelectorAll('[data-filter-type]')
    var tagButtons = filter.querySelectorAll('[data-filter-tag]')
    var state = { type: '', tag: '' }

    function valid(buttons, attr, value) {
      for (var i = 0; i < buttons.length; i++) if (buttons[i].getAttribute(attr) === value) return value
      return ''
    }

    function render() {
      var shown = 0
      for (var i = 0; i < items.length; i++) {
        var item = items[i]
        var tags = (item.getAttribute('data-tags') || '').split(' ')
        var match = (!state.type || item.getAttribute('data-type') === state.type) && (!state.tag || tags.indexOf(state.tag) !== -1)
        item.hidden = !match
        if (match) shown++
      }
      for (var t = 0; t < typeButtons.length; t++) {
        typeButtons[t].setAttribute('aria-pressed', String(typeButtons[t].getAttribute('data-filter-type') === state.type))
      }
      for (var g = 0; g < tagButtons.length; g++) {
        tagButtons[g].setAttribute('aria-pressed', String(tagButtons[g].getAttribute('data-filter-tag') === state.tag))
      }
      // Khi mở URL đã lọc, đưa lựa chọn vào vùng nhìn thấy mà không cuộn dọc trang.
      filter.querySelectorAll('[aria-pressed="true"]').forEach(function (button) {
        var group = button.parentElement
        var bounds = group.getBoundingClientRect()
        var rect = button.getBoundingClientRect()
        if (rect.left < bounds.left || rect.right > bounds.right) {
          group.scrollLeft += rect.left - bounds.left - (bounds.width - rect.width) / 2
        }
      })
      if (count && template) count.textContent = template.replace('{n}', shown).replace('{total}', items.length)
      if (clear) clear.hidden = !(state.type || state.tag)
      if (empty) empty.hidden = shown !== 0
      if (list) list.hidden = shown === 0
    }

    function update(next, push) {
      state = next
      render()
      if (push) {
        var params = new URLSearchParams()
        if (state.type) params.set('type', state.type)
        if (state.tag) params.set('tag', state.tag)
        var query = params.toString()
        history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash)
      }
    }

    function fromUrl() {
      var params = new URLSearchParams(location.search)
      update(
        {
          type: valid(typeButtons, 'data-filter-type', params.get('type') || ''),
          tag: valid(tagButtons, 'data-filter-tag', params.get('tag') || ''),
        },
        false,
      )
    }

    filter.addEventListener('click', function (event) {
      var button = event.target.closest('button')
      if (!button || !filter.contains(button)) return
      if (button.hasAttribute('data-filter-type')) {
        var type = button.getAttribute('data-filter-type')
        update({ type: type && type === state.type ? '' : type, tag: state.tag }, true)
      } else if (button.hasAttribute('data-filter-tag')) {
        var tag = button.getAttribute('data-filter-tag')
        update({ type: state.type, tag: tag && tag === state.tag ? '' : tag }, true)
      } else if (button.hasAttribute('data-filter-clear')) {
        update({ type: '', tag: '' }, true)
      }
    })
    window.addEventListener('popstate', fromUrl)
    fromUrl()
  }

  /* ---------------- Mục lục: in đậm mục đang đọc ---------------- */
  function initTocSpy() {
    var toc = document.querySelector('.toc')
    if (!toc) return
    var links = toc.querySelectorAll('a[href^="#"]')
    var entries = []
    for (var i = 0; i < links.length; i++) {
      var id = decodeURIComponent(links[i].getAttribute('href').slice(1))
      var heading = document.getElementById(id)
      if (heading) entries.push({ link: links[i], heading: heading })
    }
    if (!entries.length) return
    var current = null
    var ticking = false

    function update() {
      ticking = false
      // Mục đang đọc: heading cuối cùng đã đi qua mép trên (dưới header dính).
      var line = 140
      var active = null
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].heading.getBoundingClientRect().top - line <= 0) active = entries[j]
        else break
      }
      // Cuối trang mà heading cuối chưa chạm mép trên: coi như đang đọc mục cuối.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        active = entries[entries.length - 1]
      }
      if (active === current) return
      if (current) current.link.removeAttribute('aria-current')
      current = active
      if (!current) return
      current.link.setAttribute('aria-current', 'true')
      // Mục lục dài hơn màn hình: cuộn riêng mục lục để mục đang đọc luôn nhìn thấy.
      if (toc.scrollHeight > toc.clientHeight) {
        var box = toc.getBoundingClientRect()
        var rect = current.link.getBoundingClientRect()
        if (rect.top < box.top || rect.bottom > box.bottom) {
          toc.scrollTop += rect.top - box.top - box.height / 3
        }
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true
        window.requestAnimationFrame(update)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
  }

  function init() {
    initLangToggle()
    initThemeToggle()
    initCopyButtons()
    initWritingFilter()
    initTocSpy()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
