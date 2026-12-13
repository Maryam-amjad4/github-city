function journalText(projects, visited, goals, stops, date) {
  const owner = projects[0].owner.login;
  const clean = (value) =>
    String(value || "")
      .replace(/[\r\n\t]+/g, " ")
      .trim();
  const seen = projects.filter((r) => visited.includes(r.full_name));
  const lines = [
    "GITHUB CITY   /   " + owner,
    "Travel journal  ·  " + date + " UTC",
    "",
    seen.length + " of " + projects.length + " visible buildings visited",
    "https://github.com/" + owner,
    "",
    "HIGHLIGHTS",
  ];
  for (const s of stops)
    lines.push(clean(s.repo.name) + "  ·  " + s.why.join(" / "));
  lines.push(
    "",
    "DAILY DISCOVERIES  ·  current trip",
    ...goals.map(([q, b]) => (b ? "[x] " : "[ ] ") + clean(q)),
    "",
    "PROJECT GUIDE  ·  oldest first",
    "",
  );
  projects.forEach((r, i) => {
    lines.push(
      i +
        1 +
        ". " +
        clean(r.name) +
        (visited.includes(r.full_name) ? "  [visited]" : ""),
      clean(r.description) || "No public description supplied.",
      [
        r.created_at.slice(0, 10),
        r.language,
        r.fork ? "Fork" : "",
        r.archived ? "Archived" : "",
        r.stargazers_count + " stars",
      ]
        .filter(Boolean)
        .join("  ·  "),
      "https://github.com/" + r.full_name,
      "",
    );
  });
  lines.push(
    "Only public repositories on this street are included. Dates show repository creation. Filters and GitHub limits may affect coverage.",
  );
  return lines.join("\n");
}
if (typeof module !== "undefined") module.exports = journalText;
function previewFile(blob, name) {
  const dialog = document.getElementById("saveSheet");
  if (dialog.open) dialog.close();
  const box = dialog.querySelector(".fileView"),
    status = dialog.querySelector("[role=status]"),
    link = dialog.querySelector("a"),
    copy = dialog.querySelector(".copyFile"),
    share = dialog.querySelector(".shareFile"),
    print = dialog.querySelector(".printFile");
  box.replaceChildren();
  for (const item of [link, copy, share, print]) item.hidden = true;
  status.textContent = "";
  dialog.querySelector("h2").textContent = name;
  dialog.querySelector("small").textContent = "";
  if (!blob?.size) {
    status.textContent =
      "This file could not be created. Close this window and try again.";
    dialog.showModal();
    return;
  }
  const url = URL.createObjectURL(blob);
  const text = blob.type.startsWith("text/"),
    video = blob.type.startsWith("video/"),
    svg = blob.type.includes("svg");
  const preview = document.createElement(
    text ? "pre" : video ? "video" : "img",
  );
  box.append(preview);
  if (text) {
    preview.textContent = "Preparing journal…";
    blob.text().then((value) => {
      preview.textContent = value;
      print.hidden = false;
    });
  } else {
    if (video) preview.controls = true;
    else preview.alt = name + " preview";
    preview.onerror = () => {
      status.textContent =
        "Preview unavailable. You can still use the download link.";
    };
    preview.src = url;
  }
  dialog.querySelector("small").textContent =
    blob.size.toLocaleString() +
    " bytes  ·  " +
    (name.endsWith(".png")
      ? "PNG image"
      : text
        ? "Text document"
        : video
          ? "Video"
          : "SVG image");
  link.href = url;
  link.download = name;
  link.hidden = false;
  link.textContent = "Download " + name.split(".").at(-1).toUpperCase();
  link.onclick = () => {
    status.textContent =
      "Check your downloads. If nothing appeared, use the preview below or try the link again.";
  };
  print.onclick = () => window.print();
  if ((text || svg) && navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.textContent = text ? "Copy journal" : "Copy SVG";
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(await blob.text());
        status.textContent = "Copied to clipboard.";
      } catch {
        const range = document.createRange();
        if (svg) {
          const code = document.createElement("pre");
          code.textContent = await blob.text();
          box.replaceChildren(code);
        }
        range.selectNodeContents(box);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = "Text selected. Use your device’s Copy command.";
      }
    };
  }
  try {
    const files = [new File([blob], name, { type: blob.type })];
    if (navigator.canShare?.({ files })) {
      share.hidden = false;
      share.onclick = async () => {
        try {
          await navigator.share({ files });
        } catch (e) {
          if (e.name !== "AbortError")
            status.textContent = "Sharing unavailable. Try Download instead.";
        }
      };
    }
  } catch {}
  dialog.querySelector(".advice").textContent = text
    ? "You can also select the text or choose Print and then Save as PDF."
    : video
      ? "If downloads are blocked, open the video controls and look for Download."
      : "If downloads are blocked, right-click or press and hold the image to save it.";
  dialog.addEventListener(
    "close",
    () => {
      if (video) preview.pause();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    },
    { once: true },
  );
  dialog.showModal();
  dialog.scrollTop = 0;
  link.focus({ preventScroll: true });
}
function skyline(street, palette) {
  const list = street.slice(0, 60),
    pitch = Math.min(84, 736 / list.length),
    width = Math.floor(pitch - 3);
  const escape = (v) =>
    String(v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const box = (x, y, w, h, c) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" fill="' +
    c +
    '"/>';
  let art =
    box(0, 0, 760, 175, "#18213c") +
    '<circle cx="705" cy="42" r="15" fill="#ffcd80"/>';
  for (let i = 0; i < 57; i++)
    art += box((i * 137) % 760, 34 + ((i * 53) % 92), 2, 2, "#c6d8ee");
  for (let i = 0; i < 55; i++)
    art += box(i * 14, 98 + ((i * 79) % 45), 14, 60, "#32365b");
  list.forEach((r, i) => {
    const x = Math.round(380 - (list.length * pitch) / 2 + i * pitch),
      h = Math.min(91, 26 + Math.round(Math.log2((r.size || 0) + 1) * 3.5)),
      y = 151 - h;
    art +=
      "<g><title>" +
      escape(r.name) +
      "</title>" +
      box(x, y, width, h, palette[r.id % 4]) +
      box(x - 1, y - 3, width + 2, 4, "#ffe3a9");
    if (width > 22) art += box(x + 5, y - 10, 8, 7, "#c0685f");
    for (let j = 3; j < width - 2; j += 8)
      for (let k = 6; k < h - 9; k += 10)
        art += box(
          x + j,
          y + k,
          3,
          5,
          (r.id + j + k) % 3 ? "#fff0bd" : "#393556",
        );
    art += box(x + Math.floor(width / 2) - 2, 142, 5, 9, "#222442") + "</g>";
  });
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="175" viewBox="0 0 760 175">' +
    art +
    box(0, 151, 760, 24, "#101629") +
    '<text x="14" y="22" fill="#fff1cd" font-family="monospace">' +
    escape(street[0].owner.login) +
    " · " +
    list.length +
    " of " +
    street.length +
    " projects by size</text></svg>"
  );
}
if (typeof module !== "undefined") module.exports.skyline = skyline;
