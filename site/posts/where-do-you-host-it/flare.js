// Flare for "You built an app with AI in an afternoon. Now where do you host it safely?". Adds a stepper under
// the "build me a todo app" request that walks through the target flow one step at a time. Every step restates
// the paragraphs around the request. Without this file the post reads the same.
(function () {
  "use strict";
  var prose = document.querySelector("[data-post-body]");
  var request = prose && Array.prototype.find.call(prose.querySelectorAll("pre"), function (pre) {
    return pre.textContent.indexOf("build me a todo app and put it on my phone") !== -1;
  });
  if (!request) return;

  var steps = [
    "You ask Claude Code: build me a todo app and put it on my phone.",
    "Claude builds it.",
    "Claude deploys it over MCP.",
    "Claude replies with a link and a QR code.",
    "You scan it and add it to the Home Screen.",
    "It opens full screen with its own name and icon."
  ];

  var box = document.createElement("section");
  box.className = "flow";
  box.setAttribute("data-flare", "");
  box.setAttribute("aria-label", "The target flow, step by step");

  var head = document.createElement("p");
  head.className = "flow-head";
  head.textContent = "the target flow, step by step";
  box.appendChild(head);

  var list = document.createElement("ol");
  list.className = "flow-steps";
  var items = steps.map(function (text) {
    var li = document.createElement("li");
    li.textContent = text;
    list.appendChild(li);
    return li;
  });
  box.appendChild(list);

  var controls = document.createElement("div");
  controls.className = "flow-controls";
  var back = document.createElement("button");
  back.type = "button";
  back.textContent = "Back";
  var next = document.createElement("button");
  next.type = "button";
  var status = document.createElement("p");
  status.className = "flow-status";
  status.setAttribute("aria-live", "polite");
  controls.appendChild(back);
  controls.appendChild(next);
  controls.appendChild(status);
  box.appendChild(controls);

  var current = 0;
  var show = function (announce) {
    items.forEach(function (li, i) {
      li.className = i < current ? "done" : (i === current ? "now" : "");
      if (i === current) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
    back.setAttribute("aria-disabled", current === 0 ? "true" : "false");
    next.textContent = current === steps.length - 1 ? "Start over" : "Next";
    var text = "Step " + (current + 1) + " of " + steps.length + ".";
    status.textContent = announce ? text + " " + steps[current] : text;
  };

  back.addEventListener("click", function () {
    if (current > 0) { current -= 1; show(true); }
  });
  next.addEventListener("click", function () {
    current = current === steps.length - 1 ? 0 : current + 1;
    show(true);
  });

  show(false);
  request.parentNode.insertBefore(box, request.nextSibling);
})();
