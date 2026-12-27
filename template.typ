#let data = yaml(sys.inputs.at("data", default: "master.yaml"))

// Safe helpers so missing or null YAML fields never break compilation
#let get-dict(d, k) = {
  let v = d.at(k, default: (:))
  if v == none { (:) } else { v }
}
#let get-list(d, k) = {
  let v = d.at(k, default: ())
  if v == none { () } else { v }
}
#let get-str(d, k, fallback: "") = {
  let v = d.at(k, default: fallback)
  if v == none { fallback } else { str(v) }
}
#let get-num(d, k, fallback) = {
  let v = d.at(k, default: fallback)
  if v == none { fallback } else { float(v) }
}
#let non-empty(s) = s != none and str(s).trim() != ""
#let strip-protocol(url) = url.replace(regex("^https?://"), "").replace(regex("/+$"), "")

// --- OPTIONAL LAYOUT KNOBS (override under `layout:` in YAML) ---
#let layout = get-dict(data, "layout")
#let base-size = get-num(layout, "font_size_pt", 10.5) * 1pt
#let margin-x = get-num(layout, "margin_x_in", 0.55) * 1in
#let margin-y = get-num(layout, "margin_y_in", 0.45) * 1in

// --- OPTIONAL SECTION TITLES (override under `section_titles:` in YAML) ---
#let titles = get-dict(data, "section_titles")
#let title-edu = get-str(titles, "education", fallback: "Education")
#let title-skills = get-str(titles, "skills", fallback: "Technical Skills")
#let title-exp = get-str(titles, "experience", fallback: "Experience")
#let title-proj = get-str(titles, "projects", fallback: "Projects")

#set page(paper: "us-letter", margin: (x: margin-x, y: margin-y))
#set text(font: "Libertinus Serif", size: base-size, fill: black)
#set par(justify: false, leading: 0.52em, spacing: 0.55em)
#set list(tight: true, indent: 0.8em, body-indent: 0.45em, spacing: 0.35em)

// Section header helper
#let section(title) = {
  v(7pt)
  text(size: base-size + 0.5pt, weight: "bold", upper(title))
  v(-6pt)
  line(length: 100%, stroke: 0.6pt)
  v(2pt)
}

// --- HEADER ---
#let basics = get-dict(data, "basics")
#let contact-parts = ()
#if non-empty(get-str(basics, "location")) {
  contact-parts.push([#get-str(basics, "location")])
}
#if non-empty(get-str(basics, "phone")) {
  contact-parts.push([#get-str(basics, "phone")])
}
#if non-empty(get-str(basics, "email")) {
  let email = get-str(basics, "email")
  contact-parts.push([#link("mailto:" + email)[#email]])
}
#if non-empty(get-str(basics, "linkedin_url")) {
  let url = get-str(basics, "linkedin_url")
  let lbl = get-str(basics, "linkedin_label")
  let shown = if non-empty(lbl) { lbl } else { strip-protocol(url) }
  contact-parts.push([#link(url)[#underline[#shown]]])
}
#if non-empty(get-str(basics, "github_url")) {
  let url = get-str(basics, "github_url")
  let lbl = get-str(basics, "github_label")
  let shown = if non-empty(lbl) { lbl } else { strip-protocol(url) }
  contact-parts.push([#link(url)[#underline[#shown]]])
}
#if non-empty(get-str(basics, "website_url")) {
  let url = get-str(basics, "website_url")
  let lbl = get-str(basics, "website_label")
  let shown = if non-empty(lbl) { lbl } else { strip-protocol(url) }
  contact-parts.push([#link(url)[#underline[#shown]]])
}

#align(center)[
  #text(size: base-size + 7.5pt, weight: "bold")[#get-str(basics, "name", fallback: "Your Name")]
  #if contact-parts.len() > 0 [
    #v(-3pt)
    #text(size: calc.max(base-size - 0.5pt, 8pt))[#contact-parts.join([ | ])]
  ]
]

// --- EDUCATION ---
#let education = get-list(data, "education")
#if education.len() > 0 [
  #section(if non-empty(title-edu) { title-edu } else { "Education" })
  #for edu in education [
    #let school = get-str(edu, "school")
    #let degree = get-str(edu, "degree")
    #let date = get-str(edu, "date")
    #let loc = get-str(edu, "location")
    #let gpa = get-str(edu, "gpa")
    #let bullets = get-list(edu, "bullets").filter(b => non-empty(b))
    *#school* #h(1fr) #date \
    #emph[#degree] #h(1fr) #emph[#loc]
    #if non-empty(gpa) [
      \ GPA: #gpa
    ]
    #if bullets.len() > 0 [
      #list(..bullets)
    ]
    #v(2pt)
  ]
]

// --- SKILLS ---
#let skills = get-list(data, "skills").filter(s => get-list(s, "items").filter(i => non-empty(i)).len() > 0)
#if skills.len() > 0 [
  #section(if non-empty(title-skills) { title-skills } else { "Technical Skills" })
  #list(
    ..skills.map(s => [
      #let cat = get-str(s, "category")
      #let items = get-list(s, "items").filter(i => non-empty(i))
      #if non-empty(cat) [*#cat:* ]#items.join(", ")
    ])
  )
]

// --- EXPERIENCE ---
#let experience = get-list(data, "experience")
#if experience.len() > 0 [
  #section(if non-empty(title-exp) { title-exp } else { "Experience" })
  #for exp in experience [
    #let org = get-str(exp, "org")
    #let role = get-str(exp, "role")
    #let date = get-str(exp, "date")
    #let loc = get-str(exp, "location")
    #let subprojects = get-list(exp, "subprojects")
    #let bullets = get-list(exp, "bullets").filter(b => non-empty(b))
    *#org* #h(1fr) #date \
    #emph[#role] #h(1fr) #emph[#loc]
    #v(1pt)
    #if subprojects.len() > 0 [
      #list(
        ..subprojects.map(sub => {
          let sub-name = get-str(sub, "name")
          let sub-bullets = get-list(sub, "bullets").filter(b => non-empty(b))
          [
            *#sub-name*
            #if sub-bullets.len() > 0 [
              #list(..sub-bullets)
            ]
          ]
        })
      )
    ]
    #if bullets.len() > 0 [
      #list(..bullets)
    ]
    #v(4pt)
  ]
]

// --- OPTIONAL PROJECTS SECTION ---
#let projects = get-list(data, "projects")
#if projects.len() > 0 [
  #section(if non-empty(title-proj) { title-proj } else { "Projects" })
  #for proj in projects [
    #let pname = get-str(proj, "name")
    #let tech = get-str(proj, "tech")
    #let pdate = get-str(proj, "date")
    #let pbullets = get-list(proj, "bullets").filter(b => non-empty(b))
    *#pname* #if non-empty(tech) [ | #emph[#tech] ] #h(1fr) #pdate
    #if pbullets.len() > 0 [
      #v(1pt)
      #list(..pbullets)
    ]
    #v(4pt)
  ]
]
