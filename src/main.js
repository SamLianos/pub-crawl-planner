/* Last Drinks entry point: styles, then wiring, then boot. */
import "leaflet/dist/leaflet.css";
import "@fontsource/alfa-slab-one/400.css";
import "@fontsource/archivo/400.css";
import "@fontsource/archivo/500.css";
import "@fontsource/archivo/600.css";
import "@fontsource/archivo/700.css";
import "./styles/app.css";

import { $, notice } from "./lib/dom.js";
import { stops } from "./core/state.js";
import { load } from "./core/storage.js";
import { importFromHash } from "./core/share.js";
import { DATA_STAMP } from "./core/venues.js";
import { fitAll } from "./map/map.js";
import { drawChips } from "./ui/render/results.js";
import { renderCrawlBar } from "./ui/render/crawlbar.js";
import { selectTab } from "./ui/render/tabs.js";
import { redraw, scheduleRoute } from "./app/actions.js";
import { bindFind } from "./ui/controls/find.js";
import { bindCrawl } from "./ui/controls/crawl.js";
import { bindShare } from "./ui/controls/share.js";
import { bindSpine } from "./ui/controls/spine.js";
import { bindPin } from "./ui/controls/pin.js";
import { bindNight } from "./ui/controls/night.js";

bindNight();
drawChips();
bindFind();
bindCrawl();
bindShare();
bindSpine();
bindPin();

(async () => {
  $("stamp").textContent = DATA_STAMP;
  load();
  const imported = await importFromHash();
  renderCrawlBar();
  redraw();
  if (imported === "new")
    notice("importNotice", "Opened a shared crawl. It's saved to your list and yours to edit.");
  else if (imported === "again")
    notice("importNotice", "You already had this shared crawl, so we've opened your copy.");
  else if (imported === "bad")
    notice("importNotice", "That shared link couldn't be read. It may have been cut short in the message.");
  if (imported) selectTab("crawl");
  if (stops().length){ scheduleRoute(); fitAll(); selectTab("crawl"); }
})();
