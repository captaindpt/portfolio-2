---
layout: layout.liquid
title: About
bodyClass: about
permalink: /about/
description: I’m Mani Rashahmadi. I’m studying Engineering Systems & Computing at the University of Guelph.
---

{% if portrait.src %}
<div class="about-intro">
  <h1>Hey, my name is Mani.</h1>
  <img class="portrait" src="{{ portrait.src | escape }}" width="{{ portrait.width }}" height="{{ portrait.height }}" alt="Mani Rashahmadi" fetchpriority="high">
</div>
{% else %}
# Hey, my name is Mani.
{% endif %}

I like to figure out problems and then find solutions for them.

Sometime in middle school, I learned how a transistor works. That made me fall in love with engineering and led me to the University of Guelph, where I’m studying Engineering Systems & Computing.

Along the way, I’ve built websites, shipped [control code](/work/rover-arm/) for mobile hydraulic equipment, built AI agents and made a lot of tools for people.

[Email me](mailto:{{ site.email }}) or [see my work](/#work).
