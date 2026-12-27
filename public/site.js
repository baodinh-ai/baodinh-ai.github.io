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
    // Chỉ khi đổi theme lúc đang xem mới cho góc bàn chuyển ngày/đêm (lần tải trang thì không).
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

  /* ---------------- Đổi ngôn ngữ ---------------- */
  function initLangToggle() {
    document.querySelectorAll('.lang-toggle a').forEach(function (link) {
      link.addEventListener('click', function () {
        try {
          localStorage.setItem('lang', link.getAttribute('hreflang'))
        } catch {
          // Không lưu được thì link vẫn mở đúng trang.
        }
        // Đang lọc bài thì giữ nguyên bộ lọc; ô tìm kiếm thì bỏ vì chữ thuộc ngôn ngữ cũ.
        if (!document.querySelector('[data-writing-filter]')) return
        var params = new URLSearchParams(location.search)
        params.delete('q')
        link.search = params.toString()
      })
    })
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
    var groups = list ? list.querySelectorAll('[data-writing-group]') : []
    var status = filter.querySelector('[data-filter-status]')
    var count = filter.querySelector('[data-filter-count]')
    var clear = filter.querySelector('[data-filter-clear]')
    var empty = document.querySelector('[data-writing-empty]')
    var template = status ? status.getAttribute('data-template') : ''
    var typeButtons = filter.querySelectorAll('[data-filter-type]')
    var tagButtons = filter.querySelectorAll('[data-filter-tag]')
    var search = filter.querySelector('[data-filter-query]')
    var state = { type: '', tag: '', q: '' }

    // Bỏ dấu và chữ hoa để gõ "hoi quy" cũng ra "Hồi quy".
    function plain(text) {
      return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
    }
    var texts = []
    for (var x = 0; x < items.length; x++) {
      texts.push(plain(items[x].textContent + ' ' + (items[x].getAttribute('data-search') || '')))
    }

    function valid(buttons, attr, value) {
      for (var i = 0; i < buttons.length; i++) if (buttons[i].getAttribute(attr) === value) return value
      return ''
    }

    function render() {
      var shown = 0
      var words = plain(state.q).split(/\s+/).filter(Boolean)
      for (var i = 0; i < items.length; i++) {
        var item = items[i]
        var tags = (item.getAttribute('data-tags') || '').split(' ')
        var match = (!state.type || item.getAttribute('data-type') === state.type) && (!state.tag || tags.indexOf(state.tag) !== -1)
        for (var w = 0; match && w < words.length; w++) match = texts[i].indexOf(words[w]) !== -1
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
      // Chưa lọc gì thì không cần dòng đếm và nút xóa.
      if (status) status.hidden = !(state.type || state.tag || state.q.trim())
      if (clear) clear.hidden = false
      if (empty) empty.hidden = shown !== 0
      if (list) list.hidden = shown === 0
      // Ẩn chương hoặc series không còn bài nào khớp bộ lọc.
      for (var s = 0; s < groups.length; s++) {
        groups[s].hidden = !groups[s].querySelector('[data-type]:not([hidden])')
      }
    }

    function update(next, push) {
      state = next
      render()
      if (push) {
        var params = new URLSearchParams()
        if (state.type) params.set('type', state.type)
        if (state.tag) params.set('tag', state.tag)
        if (state.q.trim()) params.set('q', state.q.trim())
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
          q: params.get('q') || '',
        },
        false,
      )
      if (search) search.value = state.q
    }

    filter.addEventListener('click', function (event) {
      var button = event.target.closest('button')
      if (!button || !filter.contains(button)) return
      if (button.hasAttribute('data-filter-type')) {
        var type = button.getAttribute('data-filter-type')
        update({ type: type && type === state.type ? '' : type, tag: state.tag, q: state.q }, true)
      } else if (button.hasAttribute('data-filter-tag')) {
        var tag = button.getAttribute('data-filter-tag')
        update({ type: state.type, tag: tag && tag === state.tag ? '' : tag, q: state.q }, true)
      } else if (button.hasAttribute('data-filter-clear')) {
        if (search) search.value = ''
        update({ type: '', tag: '', q: '' }, true)
      }
    })
    if (search) {
      search.addEventListener('input', function () {
        update({ type: state.type, tag: state.tag, q: search.value }, true)
      })
    }
    window.addEventListener('popstate', fromUrl)
    fromUrl()
  }

  /* ---------------- Bài đã đọc (chỉ lưu trên máy của người đọc) ---------------- */
  function readPosts() {
    try {
      var list = JSON.parse(localStorage.getItem('read') || '[]')
      return Array.isArray(list) ? list : []
    } catch {
      return []
    }
  }

  function initReadMarks() {
    var read = readPosts()
    document.querySelectorAll('[data-post]').forEach(function (item) {
      var mark = item.querySelector('[data-read-mark]')
      if (mark) mark.hidden = read.indexOf(item.getAttribute('data-post')) === -1
    })
    document.querySelectorAll('[data-read-group]').forEach(function (group) {
      var count = group.querySelector('[data-read-count]')
      var total = group.querySelectorAll('[data-post]').length
      var done = group.querySelectorAll('[data-read-mark]:not([hidden])').length
      if (!count || !done) return
      count.hidden = false
      count.textContent = count.getAttribute('data-read-count').replace('{n}', done).replace('{total}', total)
    })

    // Kéo tới cuối bài thì coi như đã đọc.
    var article = document.querySelector('[data-article]')
    var end = article && article.querySelector('.post-footer')
    if (!end || !window.IntersectionObserver) return
    var observer = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return
      observer.disconnect()
      var slug = article.getAttribute('data-article')
      var list = readPosts()
      if (list.indexOf(slug) !== -1) return
      try {
        localStorage.setItem('read', JSON.stringify(list.concat(slug)))
      } catch {
        // Trình duyệt chặn localStorage thì thôi không đánh dấu.
      }
    })
    observer.observe(end)
  }

  /* ---------------- Kệ sách: bấm sách trên bàn thì mở đúng cuốn trên kệ ---------------- */
  function initBookshelf() {
    var shelf = document.querySelector('.shelf')
    if (!shelf) return
    function open(hash) {
      var book = /^#book-\d+$/.test(hash) && document.getElementById(hash.slice(1))
      if (!book) return false
      book.checked = true
      shelf.scrollIntoView()
      book.focus({ preventScroll: true })
      return true
    }
    document.querySelectorAll('.room a[href^="#book-"]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        if (open(link.getAttribute('href'))) event.preventDefault()
      })
    })
    open(location.hash)
  }

  /* ---------------- Mục lục: in đậm mục đang đọc ---------------- */
  /* Mèo trong màn hình laptop: nhìn theo con trỏ, giơ chân khều khi con trỏ vào màn hình, vuốt đầu thì
     nhắm mắt thả tim. Phần chuyển động mượt do CSS transition lo (globals.css, .cat). */
  function initCat() {
    var cat = document.querySelector('.cat')
    if (!cat || !window.PointerEvent) return
    var wall = cat.querySelector('.cat-wall')
    var head = cat.querySelector('.cat-head')
    var paws = cat.querySelectorAll('[data-paw]')
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    var last = null
    var queued = false
    var stroked = 0
    var heartSide = 1
    var petTimer
    cat.classList.add('is-live')

    function clamp(value, low, high) {
      return Math.max(low, Math.min(high, value))
    }

    function look() {
      queued = false
      var box = wall.getBoundingClientRect()
      if (!box.width || box.bottom < 0) return
      var x = 0
      var y = 0
      var inside = false
      // Đổi vị trí con trỏ sang tọa độ của hình (248 x 156), gốc nhìn là giữa hai mắt.
      var px = last ? ((last.x - box.left) / box.width) * 248 : 0
      var py = last ? ((last.y - box.top) / box.height) * 156 : 0
      if (last) {
        var far = Math.sqrt((px - 124) * (px - 124) + (py - 102) * (py - 102))
        x = (px - 124) / (far + 70)
        y = (py - 102) / (far + 70)
        inside = px > 0 && px < 248 && py > 0 && py < 156
      }
      cat.style.setProperty('--look-x', x.toFixed(3))
      cat.style.setProperty('--look-y', y.toFixed(3))
      cat.classList.toggle('is-curious', inside)
      for (var i = 0; i < paws.length; i++) {
        var home = Number(paws[i].getAttribute('data-paw'))
        var reach = inside && !last.onHead && (home < 124) === (px < 124)
        // Cẳng chân xoay quanh vai ở (home, 178), rồi vươn dài ra cho tới con trỏ.
        var turn = reach ? (Math.atan2(px - home, Math.max(178 - py, 12)) * 180) / Math.PI : 0
        var length = reach ? Math.sqrt((px - home) * (px - home) + (178 - py) * (178 - py)) - 30 : 0
        paws[i].style.setProperty('--paw-turn', clamp(turn, -48, 48).toFixed(1) + 'deg')
        paws[i].style.setProperty('--paw-reach', -clamp(length, 0, 84).toFixed(1) + 'px')
      }
    }

    function follow(event) {
      var onHead = head.contains(event.target)
      if (onHead && last && last.onHead) {
        stroked += Math.abs(event.clientX - last.x) + Math.abs(event.clientY - last.y)
        if (stroked > 30) pet(1100)
        if (stroked > 170) {
          stroked = 31
          heart()
        }
      } else if (!onHead) {
        stroked = 0
      }
      last = { x: event.clientX, y: event.clientY, onHead: onHead }
      if (!queued) {
        queued = true
        window.requestAnimationFrame(look)
      }
    }

    function pet(duration) {
      cat.classList.add('is-petted')
      clearTimeout(petTimer)
      petTimer = setTimeout(function () {
        cat.classList.remove('is-petted')
      }, duration)
    }

    function heart() {
      if (calm.matches || cat.querySelectorAll('.cat-heart').length > 5) return
      var shape = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      heartSide = -heartSide
      var x = 124 + heartSide * (40 + Math.random() * 45)
      shape.setAttribute('d', 'M' + x.toFixed(1) + ' 78c-5-9-18-4-13 6 3 6 9 9 13 13 4-4 10-7 13-13 5-10-8-15-13-6z')
      shape.setAttribute('class', 'cat-heart')
      shape.addEventListener('animationend', function () {
        shape.remove()
      })
      cat.appendChild(shape)
    }

    window.addEventListener('pointermove', follow, { passive: true })
    window.addEventListener('pointerdown', follow, { passive: true })
    root.addEventListener('mouseleave', function () {
      last = null
      look()
    })
    cat.addEventListener('click', function () {
      pet(1600)
      heart()
      setTimeout(heart, 160)
    })
  }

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
    initThemeToggle()
    initLangToggle()
    initCopyButtons()
    // Đếm bài đã đọc trước khi bộ lọc lấy chữ của từng thẻ để tìm.
    initReadMarks()
    initBookshelf()
    initCat()
    initWritingFilter()
    initTocSpy()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
