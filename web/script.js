(function () {
  "use strict";

  var tracks = [
    { id: "ty-64d6a5abd2efb6a2", title: "301", category: "撼世史诗", categoryKey: "epic" },
    { id: "ty-c3404a3a8f01cdba", title: "313", category: "撼世史诗", categoryKey: "epic" },
    { id: "ty-ac91536bc8c5b515", title: "314", category: "撼世史诗", categoryKey: "epic" },
    { id: "ty-a8daffd0188b70e5", title: "315", category: "撼世史诗", categoryKey: "epic" },
    { id: "ty-e0d0ebe6082597b0", title: "316", category: "撼世史诗", categoryKey: "epic" },
    { id: "ty-54572d79c75bd889", title: "317", category: "撼世史诗", categoryKey: "epic" },
    { id: "ty-a399660b484f5b91", title: "318", category: "撼世史诗", categoryKey: "epic" },
    { id: "ty-ad45b9fc2dcf72b3", title: "319", category: "撼世史诗", categoryKey: "epic" },
    { id: "ty-978435105373f8d2", title: "320", category: "撼世史诗", categoryKey: "epic" },
    { id: "ty-695b71c2f97d5708", title: "321", category: "撼世史诗", categoryKey: "epic" },
    { id: "ty-5753343e8d708a26", title: "24", category: "殿堂雅乐", categoryKey: "elegant" },
    { id: "ty-e0519b6a2166e023", title: "25", category: "殿堂雅乐", categoryKey: "elegant" },
    { id: "ty-cb41cd218fc7ec04", title: "26", category: "殿堂雅乐", categoryKey: "elegant" },
    { id: "ty-17e8befdcda88dab", title: "27", category: "殿堂雅乐", categoryKey: "elegant" },
    { id: "ty-7b02b79076e9177b", title: "28", category: "殿堂雅乐", categoryKey: "elegant" },
    { id: "ty-8323324c578f5455", title: "29", category: "殿堂雅乐", categoryKey: "elegant" },
    { id: "ty-7c1ff36cac3935ef", title: "30", category: "殿堂雅乐", categoryKey: "elegant" },
    { id: "ty-1201f1ea0b5241a2", title: "7", category: "殿堂雅乐", categoryKey: "elegant" },
    { id: "ty-c92278306cfdba96", title: "8", category: "殿堂雅乐", categoryKey: "elegant" },
    { id: "ty-45d1cd78c92e8687", title: "9", category: "殿堂雅乐", categoryKey: "elegant" },
    { id: "ty-2d1e1432ff041287", title: "358", category: "短频潮音", categoryKey: "short-video" },
    { id: "ty-0fa1bc567a443f70", title: "359", category: "短频潮音", categoryKey: "short-video" },
    { id: "ty-e6791d838dfbd300", title: "360", category: "短频潮音", categoryKey: "short-video" },
    { id: "ty-4100e68aae4c2524", title: "361", category: "短频潮音", categoryKey: "short-video" },
    { id: "ty-106c38ebfd50a4da", title: "363", category: "短频潮音", categoryKey: "short-video" },
    { id: "ty-072132ec9fddd974", title: "364", category: "短频潮音", categoryKey: "short-video" },
    { id: "ty-a81b34606c33058b", title: "365", category: "短频潮音", categoryKey: "short-video" },
    { id: "ty-8fac929987a319f7", title: "366", category: "短频潮音", categoryKey: "short-video" },
    { id: "ty-72d0a4540d64b4ca", title: "367", category: "短频潮音", categoryKey: "short-video" },
    { id: "ty-2a3df162ab914be0", title: "369", category: "短频潮音", categoryKey: "short-video" }
  ];

  var audio = new Audio();
  var previewVolume = createPreviewVolume(audio);
  var currentTrack = tracks[0];
  var currentFilter = "all";
  var searchQuery = "";
  var visibleTracks = tracks.slice();
  var progressFrame = 0;
  var queueMode = false;
  var switchingTrack = false;
  var lastFocusedElement = null;
  var apiMeta = document.querySelector('meta[name="tianying-api"]');
  var apiBase = apiMeta ? apiMeta.content.replace(/\/$/, "") : "";
  var orderStorageKey = "tianying-music-orders-v1";
  var purchasePollTimer = null;
  var commerceConfig = {
    enabled: true,
    price_cents: 2990,
    methods: [
      { id: "wechat", name: "微信支付", available: true, mode: "manual" },
      { id: "alipay", name: "支付宝", available: true, mode: "manual" }
    ]
  };

  var trackList = document.getElementById("track-list");
  var emptyState = document.getElementById("empty-state");
  var resultCount = document.getElementById("result-count");
  var searchInput = document.getElementById("track-search");
  var playerToggle = document.getElementById("player-toggle");
  var playerPrev = document.getElementById("player-prev");
  var playerNext = document.getElementById("player-next");
  var playerTitle = document.getElementById("player-title");
  var playerCategory = document.getElementById("player-category");
  var playerProgress = document.getElementById("player-progress");
  var playerCurrent = document.getElementById("player-current");
  var playAll = document.getElementById("play-all");
  var playFiltered = document.getElementById("play-filtered");
  var purchaseDrawer = document.getElementById("purchase-drawer");
  var purchaseBackdrop = document.querySelector(".purchase-backdrop");
  var intro = document.getElementById("intro");
  var introSkip = document.getElementById("intro-skip");
  var introAudio = document.getElementById("intro-audio");
  var introSound = document.getElementById("intro-sound");
  var dialogQr = document.getElementById("dialog-qr");
  var purchaseContent = document.getElementById("purchase-content");
  var toast = document.getElementById("toast");
  var paymentAssets = {
    wechat: { src: "assets/payment-wechat.jpg", alt: "微信支付收款码" },
    alipay: { src: "assets/payment-alipay.jpg", alt: "支付宝收款码" }
  };

  audio.preload = "none";
  tracks.forEach(function (track) {
    track.artist = "天映音乐";
    track.price_cents = 199;
    track.duration = "0:08";
  });

  function normalize(value) {
    return String(value || "").trim().toLowerCase();
  }

  function formatPrice(cents) {
    return "¥" + (Number(cents || 199) / 100).toFixed(2);
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function filteredTracks() {
    return tracks.filter(function (track) {
      var categoryMatch = currentFilter === "all" || track.categoryKey === currentFilter;
      var queryMatch =
        !searchQuery ||
        normalize(track.title).indexOf(searchQuery) !== -1 ||
        normalize(track.category).indexOf(searchQuery) !== -1;
      return categoryMatch && queryMatch;
    });
  }

  function playIcon() {
    return '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M5 3.2v11.6L15 9Z" fill="currentColor"/></svg>';
  }

  function pauseIcon() {
    return '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4.5 3.5h3v11h-3zM10.5 3.5h3v11h-3z" fill="currentColor"/></svg>';
  }

  function setPlayingState(isPlaying) {
    playerToggle.classList.toggle("is-playing", isPlaying);
    playerToggle.setAttribute("aria-label", isPlaying ? "暂停当前试听" : "播放当前试听");
    trackList.querySelectorAll(".track-row").forEach(function (row) {
      var isCurrent = row.getAttribute("data-track-id") === currentTrack.id;
      row.classList.toggle("is-playing", isCurrent && isPlaying);
      row.classList.toggle("is-active", isCurrent);
      if (isCurrent) {
        var icon = row.querySelector(".track-row__play");
        if (icon) icon.innerHTML = isPlaying ? pauseIcon() : playIcon();
      }
    });
  }

  function updatePlayerInfo() {
    playerTitle.textContent = currentTrack.title;
    playerCategory.textContent = currentTrack.category;
    playerProgress.value = "0";
    playerCurrent.textContent = "0:00";
    setPlayingState(!audio.paused && !!audio.src);
  }

  function setProgress(seconds) {
    var value = Math.max(0, Math.min(8, Number(seconds) || 0));
    playerProgress.value = String(value);
    playerCurrent.textContent = "0:0" + Math.floor(value);
  }

  function stopProgress() {
    if (progressFrame) window.cancelAnimationFrame(progressFrame);
    progressFrame = 0;
  }

  function tick() {
    if (!audio.paused) {
      setProgress(audio.currentTime);
      if (audio.currentTime < 8) {
        progressFrame = window.requestAnimationFrame(tick);
      } else {
        handlePreviewEnd();
      }
    }
  }

  function playTrack(track, startQueue) {
    if (!track) return;
    var sameTrack = audio.src && currentTrack.id === track.id;
    if (sameTrack && !audio.paused) {
      audio.pause();
      stopProgress();
      setPlayingState(false);
      return;
    }

    currentTrack = track;
    queueMode = Boolean(startQueue);
    switchingTrack = false;
    audio.pause();
    audio.src = "assets/previews/" + track.id + ".m4a";
    audio.currentTime = 0;
    updatePlayerInfo();
    setProgress(0);
    previewVolume.prepare();
    audio
      .play()
      .then(function () {
        setPlayingState(true);
        stopProgress();
        tick();
      })
      .catch(function () {
        setPlayingState(false);
      });
  }

  function nextTrack() {
    var list = visibleTracks.length ? visibleTracks : tracks;
    var index = list.findIndex(function (track) {
      return track.id === currentTrack.id;
    });
    return list[(index + 1 + list.length) % list.length];
  }

  function previousTrack() {
    var list = visibleTracks.length ? visibleTracks : tracks;
    var index = list.findIndex(function (track) {
      return track.id === currentTrack.id;
    });
    return list[(index - 1 + list.length) % list.length];
  }

  function handlePreviewEnd() {
    if (switchingTrack) return;
    switchingTrack = true;
    stopProgress();
    audio.pause();
    setProgress(8);
    if (queueMode && visibleTracks.length > 1) {
      window.setTimeout(function () {
        playTrack(nextTrack(), true);
      }, 180);
    } else {
      setPlayingState(false);
    }
  }

  function renderTracks() {
    visibleTracks = filteredTracks();
    trackList.replaceChildren();
    resultCount.textContent = String(visibleTracks.length);
    emptyState.hidden = visibleTracks.length !== 0;
    trackList.hidden = visibleTracks.length === 0;

    visibleTracks.forEach(function (track, index) {
      var row = document.createElement("div");
      row.className = "track-row";
      row.setAttribute("data-track-id", track.id);
      var play = document.createElement("button");
      play.type = "button";
      play.className = "track-row__play";
      play.setAttribute("aria-label", "播放 " + track.title + "，8 秒试听");
      play.innerHTML = playIcon();
      var number = document.createElement("span");
      number.className = "track-row__index";
      number.textContent = String(index + 1).padStart(2, "0");
      var main = document.createElement("button");
      main.type = "button";
      main.className = "track-row__main";
      main.setAttribute("aria-label", "播放 " + track.title);
      main.innerHTML =
        '<span class="track-row__info"><strong>' +
        track.title +
        "</strong><small>" +
        track.category +
        " · 天映音乐</small></span>";
      var time = document.createElement("span");
      time.className = "track-row__time";
      time.textContent = track.duration || "0:08";
      play.addEventListener("click", function () {
        playTrack(track, true);
      });
      main.addEventListener("click", function () {
        playTrack(track, true);
      });
      row.append(play, number, main, time);
      if (track.id === currentTrack.id) row.classList.add("is-active");
      trackList.appendChild(row);
    });
    setPlayingState(!audio.paused && !!audio.src);
  }

  function applyFilter(category, scrollToLibrary) {
    currentFilter = category || "all";
    document.querySelectorAll("[data-category-filter]").forEach(function (button) {
      var selected = button.getAttribute("data-category-filter") === currentFilter;
      button.classList.toggle("is-active", selected);
      if (button.classList.contains("filter-chip")) button.setAttribute("aria-pressed", String(selected));
    });
    renderTracks();
    if (scrollToLibrary) {
      document.getElementById("catalog").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  document.querySelectorAll("[data-category-filter]").forEach(function (button) {
    button.addEventListener("click", function () {
      applyFilter(button.getAttribute("data-category-filter"), true);
    });
  });

  searchInput.addEventListener("input", function () {
    searchQuery = normalize(searchInput.value);
    renderTracks();
  });

  playerToggle.addEventListener("click", function () {
    playTrack(currentTrack, queueMode);
  });

  playerPrev.addEventListener("click", function () {
    playTrack(previousTrack(), true);
  });

  playerNext.addEventListener("click", function () {
    playTrack(nextTrack(), true);
  });

  playerProgress.addEventListener("input", function () {
    var value = Number(playerProgress.value);
    if (audio.readyState > 0) {
      audio.currentTime = Math.min(value, 7.95);
    }
    setProgress(value);
  });

  playAll.addEventListener("click", function () {
    applyFilter("all", false);
    searchQuery = "";
    searchInput.value = "";
    renderTracks();
    playTrack(visibleTracks[0] || tracks[0], true);
  });

  playFiltered.addEventListener("click", function () {
    if (!visibleTracks.length) return;
    playTrack(visibleTracks[0], true);
  });

  audio.addEventListener("timeupdate", function () {
    if (audio.currentTime >= 8) {
      handlePreviewEnd();
    } else {
      setProgress(audio.currentTime);
    }
  });

  audio.addEventListener("ended", handlePreviewEnd);
  audio.addEventListener("pause", function () {
    if (!switchingTrack) setPlayingState(false);
  });
  audio.addEventListener("play", function () {
    setPlayingState(true);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closePurchase();
  });

  function requestJson(path, options) {
    return fetch(apiBase + path, options).then(function (response) {
      return response.json().then(function (payload) {
        if (!response.ok) throw new Error(payload.error || "服务暂时不可用");
        return payload;
      });
    });
  }

  function readSavedOrders() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(orderStorageKey) || "[]");
      return Array.isArray(saved)
        ? saved.filter(function (item) {
            return item && typeof item.order_id === "string" && item.order_id.length > 10;
          })
        : [];
    } catch (error) {
      return [];
    }
  }

  function rememberOrder(orderId) {
    if (!orderId) return;
    var orders = readSavedOrders().filter(function (item) {
      return item.order_id !== orderId;
    });
    orders.unshift({ order_id: orderId, saved_at: Date.now() });
    try {
      window.localStorage.setItem(orderStorageKey, JSON.stringify(orders.slice(0, 8)));
    } catch (error) {}
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          showToast("已复制");
        })
        .catch(function () {
          showToast("复制失败，请手动选择");
        });
    } else {
      showToast("请手动选择复制");
    }
  }

  function showDrawer() {
    lastFocusedElement = document.activeElement;
    document.body.classList.add("is-purchase-open");
    purchaseDrawer.setAttribute("aria-hidden", "false");
    var closeButton = purchaseDrawer.querySelector("[data-close-purchase]");
    if (closeButton) closeButton.focus();
  }

  var checkoutParams = new URLSearchParams(window.location.search);
  var issueTitles = {
    "issue-01": "第一期",
    "issue-02": "第二期",
    "issue-03": "第三期",
    "issue-04": "第四期",
    "issue-05": "第五期",
    "issue-06": "第六期",
    "issue-07": "第七期",
    "issue-08": "第八期",
    "issue-09": "第九期",
    "issue-10": "第十期",
    "issue-11": "第十一期",
    "issue-12": "第十二期",
    "issue-13": "第十三期",
    "issue-14": "第十四期",
    "issue-15": "第十五期",
    "issue-16": "第十六期",
    "issue-17": "第十七期",
    "issue-18": "第十八期",
    "issue-19": "第十九期",
    "issue-20": "第二十期",
    "issue-21": "第二十一期",
    "issue-22": "第二十二期",
    "issue-23": "第二十三期",
    "issue-24": "第二十四期",
    "issue-25": "第二十五期",
    "issue-26": "第二十六期",
    "issue-27": "第二十七期",
    "issue-28": "第二十八期",
    "issue-29": "第二十九期",
    "issue-30": "第三十期",
    "issue-31": "第三十一期",
    "issue-32": "第三十二期"
  };
  var requestedIssue = "issue-" + checkoutParams.get("issue");
  var checkoutIssue = issueTitles[requestedIssue] ? requestedIssue : "issue-01";
  var checkoutTitle = issueTitles[checkoutIssue];
  var checkoutEdition = Number(checkoutIssue.slice(-2));
  var checkoutRevision = checkoutEdition === 4 || (checkoutEdition >= 11 && checkoutEdition <= 20) ? 2 : 1;
  if (checkoutParams.has("issue")) document.title = "天映音乐 · 购买" + checkoutTitle;

  function openPurchase() {
    renderIssuePurchase();
    showDrawer();
  }

  function renderIssuePurchase() {
    purchaseContent.replaceChildren();
    if (!commerceConfig.enabled || (checkoutIssue !== "issue-01" &&
        !(commerceConfig.issue_prices || {})[checkoutIssue])) {
      purchaseContent.textContent = "本期暂无法创建订单，请稍后再试。";
      return;
    }
    var issuePrice = (commerceConfig.issue_prices || {})[checkoutIssue] || commerceConfig.price_cents;
    var title = document.createElement("h3");
    title.textContent = "整期 30 首 · " + formatPrice(issuePrice);
    var note = document.createElement("p");
    note.className = "purchase-empty";
    note.textContent = "一次获得" + checkoutTitle + "全部数字音频。付款核验后显示 7 天有效的整期下载链接。";
    var methods = document.createElement("div");
    methods.className = "payment-methods";
    commerceConfig.methods.forEach(function (configMethod) {
      if (!configMethod.available) return;
      var method = document.createElement("button");
      method.type = "button";
      method.className = "payment-method";
      method.innerHTML =
        '<span class="payment-method__mark">' +
        (configMethod.id === "wechat" ? "微" : "支") +
        "</span><span>" +
        configMethod.name +
        "</span>";
      method.addEventListener("click", function () {
        if (!apiBase || window.location.protocol === "file:") {
          renderOfflinePayment({ title: checkoutTitle, price_cents: issuePrice }, configMethod.id);
        } else {
          createIssueOrder(configMethod.id);
        }
      });
      methods.appendChild(method);
    });
    purchaseContent.append(title, note, methods);
  }

  function openPurchaseForTrack(track) {
    renderPaymentMethods(track);
    showDrawer();
  }

  function closePurchase() {
    // The stand-alone checkout page has no matching catalog beneath the drawer.
    if (document.documentElement.classList.contains("direct-checkout") &&
        purchaseDrawer.getAttribute("aria-hidden") === "false") {
      var selection = checkoutParams.has("issue") ? "?issue=" + checkoutIssue.slice(-2) : "";
      window.location.replace("./" + selection + "#catalog");
      return;
    }
    document.body.classList.remove("is-purchase-open");
    purchaseDrawer.setAttribute("aria-hidden", "true");
    window.clearInterval(purchasePollTimer);
    purchasePollTimer = null;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function renderPurchaseCatalog() {
    purchaseContent.replaceChildren();
    var note = document.createElement("p");
    note.className = "purchase-empty";
    note.textContent = "选择一首曲目购买。每首统一 " + formatPrice(commerceConfig.price_cents) + "，付款核验后显示下载链接。";
    var list = document.createElement("div");
    list.className = "purchase-track-list";
    tracks.forEach(function (track) {
      var item = document.createElement("button");
      item.type = "button";
      item.className = "purchase-track-item";
      var copy = document.createElement("span");
      copy.innerHTML = "<strong>" + track.title + "</strong><small>" + track.category + "</small>";
      var price = document.createElement("span");
      price.textContent = formatPrice(track.price_cents);
      item.append(copy, price);
      item.addEventListener("click", function () {
        renderPaymentMethods(track);
      });
      list.appendChild(item);
    });
    purchaseContent.append(note, list);
    var saved = readSavedOrders();
    if (saved.length) {
      var resume = document.createElement("button");
      resume.type = "button";
      resume.className = "purchase-resume";
      resume.textContent = "查看最近购买的下载链接";
      resume.addEventListener("click", function () {
        resumeSavedOrder(saved[0].order_id);
      });
      purchaseContent.appendChild(resume);
    }
  }

  function renderPaymentMethods(track) {
    purchaseContent.replaceChildren();
    var back = document.createElement("button");
    back.type = "button";
    back.className = "purchase-back";
    back.textContent = "← 返回曲目";
    back.addEventListener("click", renderPurchaseCatalog);
    var heading = document.createElement("h3");
    heading.textContent = track.title + " · " + formatPrice(track.price_cents);
    var methods = document.createElement("div");
    methods.className = "payment-methods";
    commerceConfig.methods.forEach(function (configMethod) {
      if (!configMethod.available) return;
      var method = document.createElement("button");
      method.type = "button";
      method.className = "payment-method";
      method.innerHTML =
        '<span class="payment-method__mark">' +
        (configMethod.id === "wechat" ? "微" : "支") +
        "</span><span>" +
        configMethod.name +
        "</span>";
      method.addEventListener("click", function () {
        if (!apiBase || window.location.protocol === "file:") {
          renderOfflinePayment(track, configMethod.id);
        } else {
          createPurchaseOrder(track, configMethod.id);
        }
      });
      methods.appendChild(method);
    });
    purchaseContent.append(back, heading, methods);
  }

  function createPurchaseOrder(track, channel) {
    showToast("正在创建订单");
    requestJson("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ track_id: track.id, payment_channel: channel })
    })
      .then(function (order) {
        rememberOrder(order.order_id);
        renderPaymentOrder(track, channel, order);
      })
      .catch(function (error) {
        showToast(error.message);
        renderOfflinePayment(track, channel);
      });
  }

  function createIssueOrder(channel) {
    showToast("正在创建整期订单");
    requestJson("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        issue_id: checkoutIssue,
        track_id: checkoutIssue,
        payment_channel: channel,
        issue_revision: checkoutRevision
      })
    })
      .then(function (order) {
        rememberOrder(order.order_id);
        renderPaymentOrder(
          { title: checkoutTitle, price_cents: (commerceConfig.issue_prices || {})[checkoutIssue] || commerceConfig.price_cents },
          channel,
          order
        );
      })
      .catch(function (error) {
        showToast(error.message);
        renderOfflinePayment({ title: checkoutTitle, price_cents: (commerceConfig.issue_prices || {})[checkoutIssue] || commerceConfig.price_cents }, channel);
      });
  }

  function renderOfflinePayment(track, channel) {
    purchaseContent.replaceChildren();
    var title = document.createElement("h3");
    title.textContent = track.title + " · " + formatPrice(track.price_cents);
    var warning = document.createElement("p");
    warning.className = "purchase-empty";
    warning.textContent = "当前无法自动创建订单，请先不要扫码付款。正式服务恢复后，这里会生成订单号和下载凭证。";
    purchaseContent.append(title, warning);
  }

  function renderPaymentOrder(track, channel, order) {
    purchaseContent.replaceChildren();
    var title = document.createElement("h3");
    title.textContent = track.title + " · " + formatPrice(order.amount_cents);
    var qr = document.createElement("img");
    qr.className = "payment-qr";
    qr.alt = channel === "wechat" ? "微信支付收款码" : "支付宝收款码";
    qr.src = order.payment_mode === "manual" ? "assets/payment-" + channel + ".jpg" : order.qr_svg;
    var orderId = document.createElement("p");
    orderId.className = "purchase-order-id";
    orderId.textContent = "订单号：" + order.order_id;
    var status = document.createElement("p");
    status.className = "order-status";
    status.textContent = order.manual_instruction || "扫码付款后点击“我已付款”，核验通过后这里会显示下载链接。";
    var actions = document.createElement("div");
    actions.className = "purchase-actions";
    var copy = document.createElement("button");
    copy.type = "button";
    copy.className = "btn btn--secondary";
    copy.textContent = "复制订单号";
    copy.addEventListener("click", function () {
      copyText(order.order_id);
    });
    var paid = document.createElement("button");
    paid.type = "button";
    paid.className = "btn btn--primary";
    paid.textContent = order.status === "awaiting_review" ? "已提交核验" : "我已付款";
    paid.disabled = order.status === "awaiting_review";
    paid.addEventListener("click", function () {
      claimManualOrder(order.order_id, paid);
    });
    actions.append(copy, paid);
    purchaseContent.append(title, qr, orderId, status, actions);
    if (order.status === "paid") startOrderPolling(order.order_id);
  }

  function claimManualOrder(orderId, button) {
    button.disabled = true;
    requestJson("/api/orders/" + encodeURIComponent(orderId) + "/claim-paid", {
      method: "POST"
    })
      .then(function () {
        button.textContent = "已提交核验";
        var status = purchaseContent.querySelector(".order-status");
        if (status) status.textContent = "已提交付款核验，通过后会自动显示下载链接。";
        startOrderPolling(orderId);
      })
      .catch(function (error) {
        button.disabled = false;
        showToast(error.message);
      });
  }

  function startOrderPolling(orderId) {
    window.clearInterval(purchasePollTimer);
    function poll() {
      requestJson("/api/orders/" + encodeURIComponent(orderId))
        .then(function (order) {
          if (order.status === "paid" && order.download_url) {
            window.clearInterval(purchasePollTimer);
            showDownload(order);
          }
        })
        .catch(function () {});
    }
    poll();
    purchasePollTimer = window.setInterval(poll, 3000);
  }

  function showDownload(order) {
    rememberOrder(order.order_id);
    purchaseContent.replaceChildren();
    var title = document.createElement("h3");
    title.textContent = "已购买，下载链接已生成";
    var note = document.createElement("p");
    note.className = "purchase-empty";
    note.textContent = "下载链接最多使用 3 次，请在有效期内保存。";
    var download = document.createElement("a");
    download.className = "btn btn--primary purchase-download";
    download.href = order.download_url;
    download.textContent = "立即下载数字文件";
    purchaseContent.append(title, note, download);
  }

  function resumeSavedOrder(orderId) {
    requestJson("/api/orders/" + encodeURIComponent(orderId))
      .then(function (order) {
        if (order.status === "paid" && order.download_url) {
          showDownload(order);
        } else {
          var track = tracks.find(function (item) {
            return item.id === order.track_id;
          }) || {
            title: issueTitles[order.track_id] || "已保存订单",
            price_cents: order.amount_cents
          };
          renderPaymentOrder(track, order.payment_channel || "wechat", order);
          startOrderPolling(order.order_id);
        }
      })
      .catch(function (error) {
        showToast(error.message);
      });
  }

  document.querySelectorAll("[data-open-purchase]").forEach(function (button) {
    button.addEventListener("click", openPurchase);
  });

  document.querySelectorAll("[data-close-purchase]").forEach(function (button) {
    button.addEventListener("click", closePurchase);
  });

  purchaseBackdrop.addEventListener("click", closePurchase);

  function dismissIntro(stopAudio) {
    document.documentElement.classList.remove("page-loading");
    document.documentElement.classList.add("page-ready");
    intro.classList.add("is-skipped");
    if (stopAudio) introAudio.pause();
  }

  introSkip.addEventListener("click", function () {
    dismissIntro(true);
  });

  function playIntroAudio() {
    introAudio.currentTime = 0;
    introAudio.volume = 0.42;
    var playback = introAudio.play();
    if (playback && typeof playback.then === "function") {
      playback
        .then(function () {
          introSound.hidden = true;
          window.setTimeout(function () {
            dismissIntro(false);
          }, 2600);
        })
        .catch(function () {
          introSound.hidden = false;
        });
    }
  }

  introSound.addEventListener("click", playIntroAudio);
  if (checkoutParams.has("issue") || checkoutParams.get("orders") === "1") {
    dismissIntro(true);
  } else {
    playIntroAudio();
    window.setTimeout(function () { dismissIntro(true); }, 2800);
  }

  function loadCommerce() {
    if (!apiBase || window.location.protocol === "file:") return Promise.resolve();
    return Promise.all([requestJson("/api/payments/config"), requestJson("/api/catalog")])
      .then(function (results) {
        commerceConfig = results[0];
        commerceConfig.price_cents = results[1].price_cents || commerceConfig.price_cents || 2990;
        var published = results[1].tracks || [];
        published.forEach(function (liveTrack) {
          var track = tracks.find(function (item) {
            return item.id === liveTrack.id;
          });
          if (!track) return;
          track.title = liveTrack.title || track.title;
          track.category = liveTrack.category || track.category;
          track.categoryKey = liveTrack.category_key || track.categoryKey;
          track.price_cents = liveTrack.price_cents || 199;
          track.preview_url = liveTrack.preview_url || "";
          track.duration = liveTrack.duration || "0:08";
        });
        renderTracks();
      })
      .catch(function () {
        commerceConfig = {
          enabled: true,
          price_cents: 2990,
          methods: [
            { id: "wechat", name: "微信支付", available: true, mode: "manual" },
            { id: "alipay", name: "支付宝", available: true, mode: "manual" }
          ]
        };
      });
  }

  document.getElementById("year").textContent = String(new Date().getFullYear());
  updatePlayerInfo();
  renderTracks();
  function openSavedOrders() {
    document.title = "天映音乐 · 我的订单";
    purchaseDrawer.querySelector(".purchase-done").textContent = "返回发行目录";
    purchaseDrawer.querySelector(".purchase-cover").hidden = true;
    purchaseDrawer.querySelector("#purchase-title").textContent = "我的订单";
    purchaseDrawer.querySelector(".purchase-desc").textContent = "查看此浏览器保存的近期订单。";
    purchaseContent.replaceChildren();
    var orders = readSavedOrders();
    if (!orders.length) purchaseContent.textContent = "当前浏览器没有保存的订单。";
    orders.forEach(function (order) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn--secondary";
      button.textContent = "查看订单 " + order.order_id.slice(0, 12);
      button.addEventListener("click", function () { resumeSavedOrder(order.order_id); });
      purchaseContent.appendChild(button);
    });
    showDrawer();
  }

  loadCommerce().then(function () {
    if (checkoutParams.get("orders") === "1") {
      dismissIntro(true);
      openSavedOrders();
    } else if (checkoutParams.has("issue")) {
      dismissIntro(true);
      document.querySelectorAll("[data-open-purchase]").forEach(function (button) {
        button.textContent = "购买" + checkoutTitle;
      });
      purchaseDrawer.querySelector("#purchase-title").textContent = "购买" + checkoutTitle;
      if (document.documentElement.classList.contains("direct-checkout")) {
        purchaseDrawer.querySelector(".purchase-done").textContent = "返回发行目录";
      }
      if (checkoutIssue !== "issue-01") {
        purchaseDrawer.querySelector(".purchase-cover").hidden = true;
        purchaseDrawer.querySelector(".purchase-desc").textContent = checkoutTitle + " · 数字音乐合集";
      }
      openPurchase();
    }
  });
})();
