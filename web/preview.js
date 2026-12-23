"use strict";

const categoryOrder = [
  ["short-video", "短频潮音"],
  ["epic", "撼世史诗"],
  ["elegant", "殿堂雅乐"],
  ["hip-hop", "嘻哈神创"]
];
const scenePicks = new Map([
  ["short-video-1", { scene: "城市街拍", tags: ["节拍稳定", "卡点剪辑"] }],
  ["short-video-5", { scene: "探店 Vlog", tags: ["节奏清晰", "生活记录"] }],
  ["short-video-3", { scene: "画面转场", tags: ["前轻后强", "短片开场"] }],
  ["epic-6", { scene: "山川航拍", tags: ["开头渐强", "大场面"] }],
  ["epic-7", { scene: "电影预告", tags: ["重音明显", "气氛铺垫"] }],
  ["epic-5", { scene: "品牌短片", tags: ["紧凑节奏", "产品展示"] }],
  ["elegant-5", { scene: "婚礼回顾", tags: ["柔和", "温暖"] }],
  ["elegant-10", { scene: "静物特写", tags: ["平缓", "安静"] }],
  ["elegant-12", { scene: "人物蒙太奇", tags: ["轻快", "典雅"] }]
]);
const issues = {
  "01": { title: "第一期", tracks: issueOneTracks, audio: "audio/issue-01/" },
  "02": { title: "第二期", tracks: issueTwoTracks, audio: "audio/" },
  "03": { title: "第三期", tracks: issueThreeTracks, audio: "audio/issue-03/" },
  "04": { title: "第四期", tracks: issueFourTracks, audio: "audio/issue-04/" },
  "05": { title: "第五期", tracks: issueFiveTracks, audio: "audio/issue-05/" },
  "06": { title: "第六期", tracks: issue06Tracks, audio: "audio/issue-06/" },
  "07": { title: "第七期", tracks: issue07Tracks, audio: "audio/issue-07/" },
  "08": { title: "第八期", tracks: issue08Tracks, audio: "audio/issue-08/" },
  "09": { title: "第九期", tracks: issue09Tracks, audio: "audio/issue-09/" },
  "10": { title: "第十期", tracks: issue10Tracks, audio: "audio/issue-10/" },
  "11": { title: "第十一期", tracks: issue11Tracks, audio: "audio/issue-11/" },
  "12": { title: "第十二期", tracks: issue12Tracks, audio: "audio/issue-12/" },
  "13": { title: "第十三期", tracks: issue13Tracks, audio: "audio/issue-13/" },
  "14": { title: "第十四期", tracks: issue14Tracks, audio: "audio/issue-14/" },
  "15": { title: "第十五期", tracks: issue15Tracks, audio: "audio/issue-15/" },
  "16": { title: "第十六期", tracks: issue16Tracks, audio: "audio/issue-16/" },
  "17": { title: "第十七期", tracks: issue17Tracks, audio: "audio/issue-17/" },
  "18": { title: "第十八期", tracks: issue18Tracks, audio: "audio/issue-18/" },
  "19": { title: "第十九期", tracks: issue19Tracks, audio: "audio/issue-19/" },
  "20": { title: "第二十期", tracks: issue20Tracks, audio: "audio/issue-20/" },
  "21": { title: "第二十一期", tracks: issue21Tracks, audio: "audio/issue-21/" },
  "22": { title: "第二十二期", tracks: issue22Tracks, audio: "audio/issue-22/" },
  "23": { title: "第二十三期", tracks: issue23Tracks, audio: "audio/issue-23/" },
  "24": { title: "第二十四期", tracks: issue24Tracks, audio: "audio/issue-24/" },
  "25": { title: "第二十五期", tracks: issue25Tracks, audio: "audio/issue-25/" },
  "26": { title: "第二十六期", tracks: issue26Tracks, audio: "audio/issue-26/" },
  "27": { title: "第二十七期", tracks: issue27Tracks, audio: "audio/issue-27/" },
  "28": { title: "第二十八期", tracks: issue28Tracks, audio: "audio/issue-28/" },
  "29": { title: "第二十九期", tracks: issue29Tracks, audio: "audio/issue-29/" },
  "30": { title: "第三十期", tracks: issue30Tracks, audio: "audio/issue-30/" },
  "31": { title: "第三十一期", tracks: issue31Tracks, audio: "audio/issue-31/" },
  "32": { title: "第三十二期", tracks: issue32Tracks, audio: "audio/issue-32/" }
};
const latestIssue = "32";
const latestEdition = issues[latestIssue];
let issue = latestIssue;
let filter = "all";
let currentTrack = null;
let trigger = null;

const search = document.querySelector("#search");
const trackList = document.querySelector("#tracks");
const sceneList = document.querySelector("#scene-picks");
const count = document.querySelector("#count");
const empty = document.querySelector("#empty");
const editionTitle = document.querySelector("#edition-title");
const editionArt = document.querySelector("#edition-art");
const buyIssue = document.querySelector("#buy-issue");
const buyIssueTitle = document.querySelector("#buy-issue-title");
const heroPreview = document.querySelector("#hero-preview");
const heroPreviewIcon = heroPreview.querySelector(".hero-preview-icon");
const heroPreviewLabel = heroPreview.querySelector(".hero-preview-label");
const hero = heroPreview.closest(".hero");
const record = document.querySelector(".sleeve");
record.querySelector(".rim-number").textContent = latestIssue;
const arc = record.querySelector(".play-arc");
const previous = document.querySelector("#previous-track");
const next = document.querySelector("#next-track");
const heroTrack = latestEdition.tracks[0];
const player = document.querySelector("#player");
const audio = document.querySelector("#audio");
const previewVolume = createPreviewVolume(audio);
const playerToggle = document.querySelector("#toggle-player");
const progress = document.querySelector("#preview-progress");
const previewTime = document.querySelector("#preview-time");
const playerError = document.querySelector("#player-error");
const nowTitle = document.querySelector("#now-title");
const nowCategory = document.querySelector("#now-category");
const nowEdition = document.querySelector("#now-edition");
const issueButtons = Array.from(document.querySelectorAll("[data-issue]"));
const filterButtons = Array.from(document.querySelectorAll("[data-key]"));

const rail = document.querySelector(".issue-rail");
const editions = document.querySelector("#editions");
const expand = document.querySelector(".show-issues");
const newer = rail.querySelector(".rail-prev");
const older = rail.querySelector(".rail-next");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let playlist = [];
let playlistIssue;

function syncRail() {
  newer.disabled = editions.scrollLeft < 1;
  older.disabled = editions.scrollLeft + editions.clientWidth >= editions.scrollWidth - 1;
}

function fitRail() {
  if (rail.classList.contains("expanded")) return;
  const gap = parseFloat(getComputedStyle(editions).columnGap);
  const minimum = window.innerWidth <= 650 ? 46 : 66;
  const slots = Math.max(1, Math.floor((editions.clientWidth + gap) / (minimum + gap)));
  editions.style.setProperty("--slots", slots);
  revealEdition(editions.querySelector('[aria-pressed="true"]'));
}

function revealEdition(button) {
  const offset = button.getBoundingClientRect().left - editions.getBoundingClientRect().left;
  const width = button.getBoundingClientRect().width;
  const step = width + parseFloat(getComputedStyle(editions).columnGap);
  const center = Math.floor((editions.clientWidth - width + 1) / (2 * step)) * step;
  editions.scrollBy({left: offset - center, behavior:"instant"});
  syncRail();
}

function toggleEditions(open) {
  rail.classList.toggle("expanded", open);
  expand.setAttribute("aria-expanded", String(open));
  expand.querySelector("span").textContent = open ? "收起期数" : "全部期数";
  if (!open) fitRail();
}

expand.addEventListener("click", () => toggleEditions(!rail.classList.contains("expanded")));
for (const [button, direction] of [[newer, -1], [older, 1]]) {
  button.addEventListener("click", () => editions.scrollBy({
    left: direction * Math.max(60, editions.clientWidth - 64),
    behavior: motion.matches ? "instant" : "smooth"
  }));
}
editions.addEventListener("scroll", syncRail, {passive:true});
window.addEventListener("resize", fitRail);
editions.addEventListener("keydown", event => {
  if (event.key === "Escape" && rail.classList.contains("expanded")) {
    toggleEditions(false);
    expand.focus();
    return;
  }
  const pos = issueButtons.indexOf(event.target);
  if (pos < 0) return;
  const target = {ArrowRight: pos + 1, ArrowLeft: pos - 1, Home: 0, End: issueButtons.length - 1}[event.key];
  if (target === undefined) return;
  event.preventDefault();
  issueButtons[target]?.focus();
});

// Each column represents a quarter second of the actual preview.
function waveform(track) {
  const samples = typeof previewWaves !== "undefined" && previewWaves[track.id];
  if (!samples) return null;
  const el = document.createElement("span");
  el.className = "wave";
  el.setAttribute("aria-hidden", "true");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 96 24");
  svg.setAttribute("preserveAspectRatio", "none");
  const bars = document.createElementNS(svg.namespaceURI, "path");
  bars.setAttribute("d", Array.from(samples, (v,i) => {
    const h = 1 + Math.round(parseInt(v, 16) * .65);
    return `M${i*3+1.5} ${12-h}v${h*2}`;
  }).join(""));
  svg.append(bars);
  el.append(svg, svg.cloneNode(true));
  return el;
}

function stepTrack(direction) {
  const index = playlist.findIndex(t => t.id === currentTrack);
  if (index < 0 || playlist.length < 2) return;
  const target = playlist[(index + direction + playlist.length) % playlist.length];
  const origin = [...document.querySelectorAll("button[data-track]")].find(b => b.dataset.track === target.id);
  playTrack(target, origin || trigger, playlistIssue, true);
}
previous.addEventListener("click", () => stepTrack(-1));
next.addEventListener("click", () => stepTrack(1));

const playIcon = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M6 3.75 14 9l-8 5.25Z" fill="currentColor"/></svg>';
const pauseIcon = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M5 4h2.6v10H5zm5.4 0H13v10h-2.6z" fill="currentColor"/></svg>';

function updatePlaybackState() {
  const isPlaying = !audio.paused;
  playerToggle.innerHTML = isPlaying ? pauseIcon : playIcon;
  playerToggle.setAttribute("aria-label", isPlaying ? "暂停试听" : "播放试听");
  const playingHeroTrack = isPlaying && currentTrack === heroTrack.id;
  const canResumeHeroTrack = currentTrack === heroTrack.id && !audio.ended && audio.currentTime > 0;
  heroPreviewIcon.innerHTML = playingHeroTrack ? pauseIcon : playIcon;
  heroPreviewLabel.textContent = playingHeroTrack
    ? "暂停试听"
    : canResumeHeroTrack ? "继续试听" : "试听" + latestEdition.title;
  hero.classList.toggle("is-preview-playing", playingHeroTrack);
  record.setAttribute("aria-label", heroPreviewLabel.textContent);
  player.classList.toggle("is-playing", isPlaying);
  for (const button of document.querySelectorAll("button[data-track]")) {
    button.classList.toggle("is-current", button.dataset.track === currentTrack);
    const playing = button.dataset.track === currentTrack && isPlaying;
    button.classList.toggle("is-playing", playing);
    const label = (playing ? "暂停 " : "试听 ") + button.dataset.label;
    if (button.getAttribute("aria-label") !== label) {
      button.querySelector(".play-icon").innerHTML = playing ? pauseIcon : playIcon;
      button.setAttribute("aria-label", label);
    }
  }
}

function updatePreviewProgress() {
  const duration = Number.isFinite(audio.duration) ? Math.min(8, audio.duration) : 0;
  const seconds = Math.min(duration, audio.currentTime);
  progress.disabled = duration <= 0;
  const fraction = Math.min(1, seconds / (duration || 8));
  arc.setAttribute("stroke-dashoffset", currentTrack === heroTrack.id ? 100 * (1 - fraction) : 100);
  player.style.setProperty("--played", (100 * fraction) + "%");
  trackList.style.setProperty("--played", (100 * fraction) + "%");
  progress.value = seconds;
  progress.style.setProperty("--progress", (seconds / 8 * 100) + "%");
  progress.setAttribute("aria-valuetext", Math.floor(seconds) + " 秒，共 8 秒");
  previewTime.textContent = "0:0" + Math.floor(seconds);
}

function startPlayback() {
  playerError.hidden = true;
  previewVolume.prepare();
  audio.play().catch((error) => {
    if (error.name !== "AbortError" && currentTrack) playerError.hidden = false;
  });
}

function trackDisplayTitle(track) {
  return /^\d+$/.test(track.title) ? track.title + " 号" : track.title;
}

function playTrack(track, button, sourceIssue, stepping = false) {
  if (!stepping) {
    // Keep the listener's selection even if the catalog is filtered while playing.
    const group = button.closest("#scene-picks, #tracks");
    const all = issues[sourceIssue].tracks;
    if (!group) playlist = all;
    else {
      const tracksById = new Map(all.map(t => [t.id, t]));
      playlist = [...group.querySelectorAll("button[data-track]")].map(b => tracksById.get(b.dataset.track));
    }
    playlistIssue = sourceIssue;
    previous.disabled = next.disabled = playlist.length < 2;
  }
  trigger = button;
  playerError.hidden = true;
  if (currentTrack !== track.id) {
    currentTrack = track.id;
    nowTitle.textContent = trackDisplayTitle(track);
    nowTitle.title = nowTitle.textContent;
    player.querySelector(".wave")?.remove();
    const wave = waveform(track);
    if (wave) player.querySelector(".player-track").append(wave);
    nowCategory.textContent = track.category + " · " + issues[sourceIssue].title;
    nowEdition.textContent = sourceIssue;
    audio.src = issues[sourceIssue].audio + track.id + ".m4a";
    updatePreviewProgress();
  } else if (!audio.paused) {
    audio.pause();
    return;
  }
  player.hidden = false;
  document.body.classList.add("has-player");
  startPlayback();
}

function stopPlayback(restoreFocus = false) {
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  currentTrack = null;
  player.hidden = true;
  previewVolume.close();
  document.body.classList.remove("has-player");
  playerError.hidden = true;
  updatePlaybackState();
  updatePreviewProgress();
  if (restoreFocus) (trigger?.isConnected ? trigger : search).focus();
  trigger = null;
}

function renderTracks() {
  const queries = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const editionTracks = issues[issue].tracks;
  const genres = new Set(editionTracks.map((track) => track.key));
  const tracks = editionTracks.filter((track) => {
    const pick = scenePicks.get(track.id);
    const terms = [track.title, track.title + "号", track.category];
    if (pick) terms.push(pick.scene, ...pick.tags);
    const text = terms.join(" ").toLowerCase();
    return (filter === "all" || track.key === filter) &&
      queries.every((query) => text.includes(query));
  });
  const fragment = document.createDocumentFragment();
  const groupedTracks = new Map(categoryOrder.map(([key]) => [key, []]));
  for (const track of tracks) groupedTracks.get(track.key).push(track);

  let groupCount = 0;
  for (const [key, category] of categoryOrder) {
    const groupTracks = groupedTracks.get(key);
    if (!groupTracks.length) continue;
    groupCount += 1;
    const section = document.createElement("section");
    section.className = "track-group";
    section.dataset.category = key;
    const header = document.createElement("div");
    header.className = "track-group__header";
    const heading = document.createElement("h3");
    heading.id = "group-" + key;
    heading.textContent = category;
    const groupCountLabel = document.createElement("span");
    groupCountLabel.textContent = groupTracks.length + " 首";
    header.append(heading, groupCountLabel);
    const list = document.createElement("ul");
    list.className = "tracks";
    section.setAttribute("aria-labelledby", heading.id);
    for (const track of groupTracks) list.append(createTrackRow(track));
    section.append(header, list);
    fragment.append(section);
  }
  trackList.classList.toggle("is-single", groupCount === 1);
  trackList.replaceChildren(fragment);
  count.textContent = tracks.length + " 首";
  empty.hidden = tracks.length !== 0;
  for (const button of filterButtons) {
    button.hidden = button.dataset.key !== "all" && !genres.has(button.dataset.key);
    button.setAttribute("aria-pressed", String(button.dataset.key === filter));
  }
  updatePlaybackState();
  updatePreviewProgress();
}

function makePlayButton(track, sourceIssue, featured = false) {
  const pick = scenePicks.get(track.id);
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.track = track.id;
  button.dataset.label = featured
    ? pick.scene + " · " + track.category + " " + trackDisplayTitle(track)
    : track.category + " " + trackDisplayTitle(track);
  const icon = document.createElement("span");
  icon.className = "play-icon";
  icon.setAttribute("aria-hidden", "true");
  const copy = document.createElement("span");
  copy.className = "track-copy";
  const title = document.createElement("strong");
  title.textContent = featured ? pick.scene : trackDisplayTitle(track);
  copy.append(title);
  if (pick) {
    const hint = document.createElement("small");
    hint.textContent = featured
      ? [trackDisplayTitle(track), ...pick.tags].join(" · ")
      : pick.scene;
    copy.append(hint);
  }
  button.append(icon, copy);
  if (!featured && /^\d+$/.test(track.title)) {
    const wave = waveform(track);
    if (wave) button.append(wave);
  }
  button.addEventListener("click", () => playTrack(track, button, sourceIssue));
  return button;
}

function createTrackRow(track) {
  const row = document.createElement("li");
  row.className = "track";
  row.append(makePlayButton(track, issue));
  return row;
}

function renderScenePicks() {
  const tracks = new Map(issueTwoTracks.map((track) => [track.id, track]));
  for (const [key, category] of categoryOrder) {
    const group = document.createElement("div");
    group.className = "scene-group";
    group.dataset.category = key;
    const heading = document.createElement("h3");
    heading.textContent = category;
    const list = document.createElement("ul");
    for (const id of scenePicks.keys()) {
      const track = tracks.get(id);
      if (!track || track.key !== key) continue;
      const row = document.createElement("li");
      row.className = "scene-pick";
      row.append(makePlayButton(track, "02", true));
      list.append(row);
    }
    if (list.childElementCount) {
      group.append(heading, list);
      sceneList.append(group);
    }
  }
  document.querySelector("#scenes").hidden = false;
}

function selectIssue(nextIssue) {
  const chosen = issueButtons.find(b => b.dataset.issue === nextIssue);
  if (rail.classList.contains("expanded")) toggleEditions(false);
  revealEdition(chosen);
  if (nextIssue === issue) return;
  stopPlayback();
  issue = nextIssue;
  filter = "all";
  search.value = "";
  for (const button of issueButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.issue === issue));
  }
  editionTitle.textContent = "场景配乐 · " + issues[issue].title;
  editionArt.dataset.edition = issue;
  editionArt.querySelector("span").textContent = issue;
  buyIssue.href = "checkout.html?issue=" + issue;
  buyIssueTitle.textContent = "购买" + issues[issue].title;
  renderTracks();
}

for (const button of issueButtons) {
  button.setAttribute("aria-label", button.textContent);
  button.textContent = button.dataset.issue;
  button.addEventListener("click", () => selectIssue(button.dataset.issue));
}
for (const button of filterButtons) {
  button.addEventListener("click", () => {
    filter = button.dataset.key;
    renderTracks();
  });
}
fitRail();
document.querySelector("#clear-search").addEventListener("click", () => {
  filter = "all";
  search.value = "";
  renderTracks();
  search.focus();
});
search.addEventListener("input", renderTracks);
record.addEventListener("click", () => playTrack(heroTrack, record, latestIssue));
heroPreview.addEventListener("click", () => playTrack(heroTrack, heroPreview, latestIssue));
for (const event of ["play", "pause", "ended"]) audio.addEventListener(event, updatePlaybackState);
for (const event of ["loadedmetadata", "timeupdate", "durationchange", "emptied"]) {
  audio.addEventListener(event, updatePreviewProgress);
}
playerToggle.addEventListener("click", () => {
  if (audio.paused) startPlayback();
  else audio.pause();
});
progress.addEventListener("input", () => {
  audio.currentTime = Math.min(Number(progress.value), audio.duration);
  updatePreviewProgress();
});
document.querySelector("#close-player").addEventListener("click", () => stopPlayback(true));
renderScenePicks();
const requestedEdition = new URLSearchParams(window.location.search).get("issue");
if (requestedEdition !== latestIssue && Object.prototype.hasOwnProperty.call(issues, requestedEdition)) {
  selectIssue(requestedEdition);
} else {
  renderTracks();
}
heroPreview.hidden = false;
