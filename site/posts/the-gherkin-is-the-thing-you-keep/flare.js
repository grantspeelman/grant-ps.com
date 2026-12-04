// Flare for "Discovery is the skill, executable specs are the output". Adds a two-position switch under the paragraph that
// describes prototype mode and real mode, showing what stays and what gets hardened. Every line restates
// that paragraph. Without this file the post reads the same.
(function () {
  "use strict";
  var prose = document.querySelector("[data-post-body]");
  var para = prose && Array.prototype.find.call(prose.querySelectorAll("p"), function (p) {
    return p.textContent.indexOf("The repo is in prototype mode.") === 0;
  });
  if (!para) return;

  var layers = [
    {
      name: "Gherkin scenarios",
      prototype: "Written from the conversation, for the client to argue with.",
      real: "Would stay exactly where they are. The approved scenarios would be the definition of done.",
      status: "would stay"
    },
    {
      name: "GraphQL contract",
      prototype: "The door the UI and Cucumber both use.",
      real: "Would stay exactly where it is.",
      status: "would stay"
    },
    {
      name: "Everything underneath",
      prototype: "Optimised for speed and allowed to be rough.",
      real: "Would be hardened: linters, security checks, proper error handling, the gates a real product needs. An engineer would review that work.",
      status: "would be hardened"
    }
  ];

  var modes = [
    { id: "prototype", label: "Prototype mode" },
    { id: "real", label: "Real mode (not built yet)" }
  ];

  var box = document.createElement("fieldset");
  box.className = "modes";
  box.setAttribute("data-flare", "");
  var legend = document.createElement("legend");
  legend.textContent = "Switch modes: what stays, what changes";
  box.appendChild(legend);

  var picker = document.createElement("div");
  picker.className = "modes-pick";
  box.appendChild(picker);

  var stack = document.createElement("ul");
  stack.className = "modes-stack";
  stack.setAttribute("aria-live", "polite");

  var show = function (mode) {
    stack.textContent = "";
    box.setAttribute("data-mode", mode);
    layers.forEach(function (layer) {
      var li = document.createElement("li");
      var name = document.createElement("span");
      name.className = "modes-name";
      name.textContent = layer.name;
      li.appendChild(name);
      if (mode === "real") {
        var status = document.createElement("span");
        status.className = "modes-status";
        status.textContent = layer.status;
        li.appendChild(status);
      }
      var what = document.createElement("span");
      what.className = "modes-what";
      what.textContent = layer[mode];
      li.appendChild(what);
      stack.appendChild(li);
    });
  };

  modes.forEach(function (m, i) {
    var label = document.createElement("label");
    var input = document.createElement("input");
    input.type = "radio";
    input.name = "gherkin-mode";
    input.value = m.id;
    input.checked = i === 0;
    input.addEventListener("change", function () { show(m.id); });
    var text = document.createElement("span");
    text.textContent = m.label;
    label.appendChild(input);
    label.appendChild(text);
    picker.appendChild(label);
  });

  show(modes[0].id);
  box.appendChild(stack);
  para.parentNode.insertBefore(box, para.nextSibling);
})();
