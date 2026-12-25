/* References page.
   To add a referee, copy an entry in REFERENCES and fill it in.
   Only add people who have agreed to be listed, and use their own words for the quote.
   Contact details are never shown: visitors request them by email.

   {
     name: "Full name",
     role: "Their job title",
     company: "Company name",
     relationship: "How you know each other",
     pull: "One line from their quote to highlight (their exact words)",
     quote: ["Paragraph one, in their words.", "Paragraph two."],
     strengths: ["Words they used about you"],
     linkedin: ""   // optional: their LinkedIn profile URL, only if they're happy to share it
   }
*/
var REFERENCES = [
  {
    name: "Agboola Dolapo",
    role: "Product Manager",
    company: "SoftGEM Global Technologies",
    relationship: "We work together at SoftGEM",
    pull: "She is approachable, collaborative, and encourages teamwork while maintaining a high standard of professionalism and accountability.",
    quote: [
      "I am pleased to recommend Jessica and provide a positive reference for her. Having had the opportunity to work with her, I have found her to be a dedicated, professional, and supportive leader who demonstrates a strong sense of responsibility and commitment to her work.",
      "She exhibits excellent leadership qualities, communicates expectations effectively, and provides guidance and direction to ensure that team objectives are achieved. She is approachable, collaborative, and encourages teamwork while maintaining a high standard of professionalism and accountability.",
      "Her ability to coordinate activities, manage responsibilities, and engage with team members reflects her dedication to achieving organisational goals. I believe she would be a valuable asset to any team or organisation, and I am happy to recommend her."
    ],
    strengths: ["Excellent leadership", "Communicates expectations", "Collaborative", "Accountable"],
    linkedin: ""
  },
  {
    name: "Abraham Oluremi",
    role: "Backend Lead",
    company: "SoftGEM Global Technologies",
    relationship: "We work together at SoftGEM",
    pull: "She performs whatever she does with speed and accuracy.",
    quote: [
      "Jessica is fast!!! She performs whatever she does with speed and accuracy. While being fast, she is quick to learn and recognize patterns. She pays attention to details and never shies away from work."
    ],
    strengths: ["Speed and accuracy", "Quick to learn", "Recognises patterns", "Never shies away from work"],
    linkedin: ""
  },
  {
    name: "Samuel Momoh",
    role: "Lead Frontend Engineer",
    company: "Loopscribe",
    relationship: "We worked together at Loopscribe",
    pull: "She has a natural ability to identify issues and ensure that things meet the expected standards.",
    quote: [
      "I had the pleasure of working with her and can confidently say she is an excellent professional. She initially worked as a tester, where she consistently demonstrated exceptional testing skills, strong analytical thinking, and a remarkable eye for detail. She has a natural ability to identify issues and ensure that things meet the expected standards.",
      "When she transitioned into project management, she brought the same level of dedication, precision, and critical thinking to the role, delivering excellently. Her ability to understand details, anticipate potential gaps, and ensure things are done right makes her a valuable asset to any team.",
      "I highly recommend her for any opportunity that requires strong ownership, attention to detail, quality assurance, and effective project management."
    ],
    strengths: ["Strong ownership", "Attention to detail", "Quality assurance", "Effective project management"],
    linkedin: ""
  },
  {
    name: "Muhammad Kassim",
    role: "CTO",
    company: "Transparency Hub Network",
    relationship: "We worked together at Transparency Hub Network",
    pull: "She took the initiative to flag issues early and follow up until they were resolved.",
    quote: [
      "Jessica handled quality assurance at Transparency Hub Network. She was diligent in her reviews and took the initiative to flag issues early and follow up until they were resolved. She planned her work carefully so she could meet deadlines while still giving each review the attention it needed. When the team needed extra support, she stepped in and took on work outside her usual responsibilities. I appreciated how dependable she was and would happily recommend her for a QA role."
    ],
    strengths: ["Diligent", "Takes initiative", "Plans carefully", "Dependable"],
    linkedin: ""
  }
];

(function () {
  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function initials(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var grid = document.getElementById("ref-grid");
    if (grid) {
      if (!REFERENCES.length) {
        grid.hidden = true;
      } else {
        grid.innerHTML = REFERENCES.map(function (r, i) {
          var subject = encodeURIComponent("Reference request: " + r.name);
          var paras = Array.isArray(r.quote) ? r.quote : (r.quote ? [r.quote] : []);
          return '<figure class="ref-card" data-reveal style="--d:' + (i * 0.1) + 's">' +
            '<span class="ref-mark" aria-hidden="true">\u201c</span>' +
            (r.pull ? '<p class="ref-pull">' + esc(r.pull) + "</p>" : "") +
            (paras.length ? '<blockquote class="ref-quote">' + paras.map(function (q) { return "<p>" + esc(q) + "</p>"; }).join("") + "</blockquote>" : "") +
            (r.strengths && r.strengths.length ? '<ul class="ref-strengths" aria-label="Strengths ' + esc(r.name.split(" ")[0]) + ' mentions">' +
              r.strengths.map(function (t, k) { return '<li style="--k:' + k + '">' + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
            '<div class="ref-foot"><figcaption><span class="ref-avatar" aria-hidden="true">' + esc(initials(r.name)) + "</span>" +
            '<span class="ref-who"><strong>' + esc(r.name) + "</strong><span>" + esc(r.role) + " \u00b7 " + esc(r.company) + "</span>" +
            (r.relationship ? '<span class="ref-rel">' + esc(r.relationship) + "</span>" : "") + "</span></figcaption>" +
            '<div class="ref-card-actions"><a class="btn btn-ghost btn-sm" href="mailto:fruitfuljessica@gmail.com?subject=' + subject + '">Request contact details</a>' +
            (r.linkedin && /^https:\/\/(www\.)?linkedin\.com\//.test(r.linkedin) ? '<a class="btn btn-ghost btn-sm" href="' + esc(r.linkedin) + '" target="_blank" rel="noopener noreferrer">LinkedIn</a>' : "") +
            "</div></div></figure>";
        }).join("");
      }
    }

    var copy = document.getElementById("copy-email");
    if (copy) {
      copy.addEventListener("click", function () {
        var email = copy.dataset.email;
        function done(msg) { copy.textContent = msg; setTimeout(function () { copy.textContent = "Copy email"; }, 2000); }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(function () { done("Copied"); }, function () { done("Couldn't copy"); });
        } else { done("Couldn't copy"); }
      });
    }
  });
})();
