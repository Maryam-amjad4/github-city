function cityTrail(repos) {
  const stops = new Map();
  function pick(field, earliest, label) {
    let best, score;
    for (const repo of repos) {
      const value =
        field === "stargazers_count" ? repo[field] : Date.parse(repo[field]);
      if (
        !Number.isFinite(value) ||
        (field === "stargazers_count" && value <= 0)
      )
        continue;
      if (!best || (earliest ? value < score : value > score)) {
        best = repo;
        score = value;
      }
    }
    if (!best) return;
    if (!stops.has(best)) stops.set(best, { repo: best, why: [] });
    stops.get(best).why.push(
      label +
        (field === "stargazers_count"
          ? score.toLocaleString("en") + " stars"
          : new Date(score).toLocaleDateString("en-GB", {
              timeZone: "UTC",
              day: "numeric",
              month: "short",
              year: "numeric",
            })),
    );
  }
  pick("created_at", true, "Earliest project here · ");
  pick("stargazers_count", false, "Most starred here · ");
  pick("pushed_at", false, "Last code push on this street · ");
  return [...stops.values()];
}
if (typeof module !== "undefined") module.exports = cityTrail;

function makeChapters(scope) {
  if (!scope.length) return [];
  const owners = [...new Set(scope.map((r) => r.owner.login))];
  const date = (r) =>
    new Date(r.created_at).toLocaleDateString("en-GB", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  const first = scope[0],
    last = scope.at(-1);
  const chapters = [
    {
      kind: "arrival",
      title: owners[0] + " Central",
      line:
        owners.length > 1
          ? "Our route connects " +
            owners.length +
            " cities. First up is " +
            first.name +
            "."
          : scope.length === 1
            ? "There’s just one stop on this line. Let’s look inside " +
              first.name +
              "."
            : "This city has " +
              scope.length +
              " buildings. Our first stop is " +
              first.name +
              ", built in " +
              date(first) +
              ".",
      repo: first,
      seconds: 4,
    },
  ];
  for (const [n, owner] of owners.entries()) {
    const batch = scope.filter((r) => r.owner.login === owner),
      start = batch[0],
      end = batch.at(-1);
    if (n)
      chapters.push({
        kind: "arrival",
        title: owner + " Central",
        line:
          "Next city, " +
          owner +
          ". We’re going back to " +
          date(start) +
          " to visit " +
          start.name +
          ".",
        repo: start,
        seconds: 4,
      });
    const stops = cityTrail(batch);
    const visit = (s) => {
      const r = s.repo,
        notes = [];
      if (r === start) {
        const next = batch[1],
          gap = next
            ? Math.floor(
                (Date.parse(next.created_at) - Date.parse(r.created_at)) /
                  86400000,
              )
            : 0;
        notes.push(
          batch.length === 1
            ? "This project dates to " + date(r) + "."
            : gap > 0
              ? "This was the first building in view. The next one appeared " +
                gap.toLocaleString("en") +
                (gap === 1 ? " day" : " days") +
                " later."
              : "This and the next project appeared less than a day apart.",
        );
      }
      if (s.why.some((w) => w.startsWith("Most starred")))
        notes.push(
          (r === start ? "It also has " : "This project has ") +
            r.stargazers_count.toLocaleString("en") +
            (r.stargazers_count === 1 ? " star" : " stars") +
            ", the most on this street.",
        );
      if (
        s.why.some((w) => w.startsWith("Last code")) &&
        r !== start &&
        notes.length === 0
      )
        notes.push(
          "The most recent push on this street landed here on " +
            new Date(r.pushed_at).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
              timeZone: "UTC",
            }) +
            ".",
        );
      const desc = r.description?.trim();
      const insideLine = desc
        ? desc.length > 145
          ? desc.slice(0, 142).replace(/\s+\S*$/, "") + "…"
          : desc
        : r.archived
          ? "This project is archived. You can still visit its files."
          : r.fork
            ? "This project began as a copy of another repository. Visit to explore its files."
            : r.language
              ? "The main language here is " +
                r.language +
                ". Visit to look through the files."
              : "The owner left no description. Visit to see what’s inside.";
      const line = notes.join(" ") || s.why.join(" · ");
      chapters.push({
        kind: "visit",
        title: r.name,
        line,
        insideLine,
        repo: r,
        seconds: Math.max(
          9,
          Math.min(17, Math.ceil(Math.max(line.length, insideLine.length) / 7)),
        ),
      });
    };
    if (stops.length) visit(stops[0]);
    if (batch.length > 1) {
      const byYear = new Map();
      for (const r of batch) {
        const year = r.created_at.slice(0, 4);
        byYear.set(year, (byYear.get(year) || 0) + 1);
      }
      const [year, count] = [...byYear].sort((a, b) => b[1] - a[1])[0];
      const span =
        date(start) === date(end)
          ? "In " + date(start)
          : "From " + date(start) + " to " + date(end);
      const line =
        count > 1 && byYear.size > 1
          ? count +
            " of the " +
            batch.length +
            " projects in view appeared in " +
            year +
            " alone."
          : span + ", " + batch.length + " projects took shape here.";
      chapters.push({
        kind: "growth",
        batch,
        title: owner + " grows",
        line:
          line + (batch.length > 13 ? " The skyline shows 13 of them." : ""),
        repo: end,
        seconds: 6,
      });
    }
    stops.slice(1).forEach(visit);
  }
  const languages = new Set(scope.map((r) => r.language).filter(Boolean));
  chapters.push({
    kind: "end",
    title: "Last stop at sunset",
    line:
      (languages.size > 1
        ? "These projects use " + languages.size + " primary languages. "
        : "") +
      (scope.length > 13 ? "This view includes 13 landmarks. " : "") +
      "Take a postcard home or step back onto the street.",
    repo: last,
    seconds: 5,
  });
  return chapters;
}
if (typeof module !== "undefined") module.exports.makeChapters = makeChapters;
