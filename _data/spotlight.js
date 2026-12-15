const roverField = {
  subject: "the solar panel rover",
  src: "/assets/img/rover-field.webp", width: 1086, height: 1448,
  alt: "A tracked solar panel rover outdoors with the hydraulic arm raised and its four suction cups facing down.",
  cap: "Solar panel rover. Photo edited with AI for privacy."
};

const slewBearing = {
  subject: "the rover’s slew bearing",
  src: "/assets/img/slew-bearing.webp", width: 1448, height: 1086,
  alt: "A mechanic working beside the bolted ring at the base of the rover arm.",
  cap: "The rover’s slew bearing. Photo edited with AI for privacy."
};

module.exports = [
  {
    slug: "rover-arm",
    image: roverField,
    fieldPhotos: [roverField, slewBearing],
    title: "Hydraulic arm simulator",
    lane: "Solar panel rover", when: "2026",
    short: "I built a 3D replay tool to compare the rover’s motion with my simulation. Running the real control code in the model caught a deadlock before it reached the machine.",
    summary: "I built a simulator that ran the same control code as our solar panel rover. It caught a deadlock before we loaded that version onto the machine.",
    body: [
      "I wrote the motion sequence for a knuckleboom arm with six hydraulic functions. I wanted to see where the simulation stopped matching the machine. I built a Three.js interface that replayed the sensor readings and drew the model’s prediction as a second arm. I could check the joint angles, valve commands and clearance at the moment the two arms diverged.",
      "An interpreter ran the same Structured Text files we loaded into the rover’s controller. I fitted the hydraulic model to field logs so it could turn valve commands into joint motion and feed the positions back to the code.",
      "I checked the interpreter against the compiled controller application exported as an FMU. On a scripted cycle, the two followed the same sequence within one or two controller scans.",
      "Shubham and I tried about 46 iterations in simulation and tested a smaller range of movements on the rover. The model tracked gentle movements well. At higher speeds, it lagged behind the real arm."
    ]
  },
  {
    slug: "docket", title: "Docket", lane: "Applied AI", when: "2026",
    short: "An AI assistant that helps reception route invoices for approval.",
    summary: "A freight bill can name the right branch on the last page. I built Docket to read the whole attachment and suggest who should approve it.",
    body: [
      "I built rules from 5,601 past filing decisions and compared them with an independent reading by a language model. When the two disagreed, Docket asked the receptionist. Staff approved every upload."
    ],
    finding: "A carrier changed its layout and all 119 of its subsequent bills went to manual review. The error count stayed flat. I caught the change by checking how often Docket asked for help, carrier by carrier."
  },
  {
    slug: "docs", title: "Flocumentation", lane: "Engineering tools", when: "2026",
    short: "Flags conflicting labels in controller code, drawings and pinout sheets.",
    summary: "Three files give the same pin three different names. I built Flocumentation so an engineer can see the disagreement and decide which file to correct.",
    body: [
      "In this demo, the program calls pin C1P04 an enable switch. The drawing says deadman pedal. The spreadsheet says seat switch. The demo shows a proposal to replace “seat switch” with “enable switch” alongside its sources. An engineer decides whether to accept the change."
    ],
    finding: "The desktop app generates Excel pinout sheets. In a separate test, my documentation pipeline produced six document types from one controller project. On a separate test against one held-out pinout, 31 of 40 signal labels matched exactly. The drafting agent counted seven spelling or abbreviation variants as equivalent. One label was wrong and one was missing.",
    links: [{href:"/work/reader/",label:"How the app reads controller code"}]
  },
  {
    slug: "reader", title: "Controller search", lane: "Engineering tools", when: "2026",
    short: "Traces a signal from its source to the pages that use it.",
    summary: "Where does a temperature reading go after the controller picks it up? I built a Python reader to follow signals across pages of a machine program.",
    body: [
      "The vendor’s editor stores each program in a proprietary format. My reader opens the file and exposes 54 types of queries through a Model Context Protocol server. An engineer can follow the answer back to the original page."
    ],
    traces: [
      {
            "name": "oil_temp",
            "source": "Outrigger Rear Left / Oil Temperature",
            "pages": [
                  "Oil Temperature Logic",
                  "Cooler Fan Logic",
                  "CAN Status Transmit"
            ]
      },
      {
            "name": "engine_running",
            "source": "Engine Logic",
            "pages": [
                  "Engine Outputs"
            ]
      },
      {
            "name": "slew_cmd",
            "source": "Slew Inputs",
            "pages": [
                  "Slew Logic"
            ]
      }
],
    finding: "The reader opened all 357 project files in our library. Its page hierarchy matched the vendor’s export across 239,038 pages. I used that comparison to verify the file structure. I haven’t measured answer accuracy across those projects.",
    links: [{href:"/work/docs/",label:"How I used it to check documents"}]
  },
  {
    slug:"phase-gradient", title:"The Phase Is the Gradient",lane:"Research",when:"2026",
    short:"A paper on how networks of oscillators can learn.",
    summary:"What can a network of oscillators learn from a small change in timing?",
    body:[
      "In my first-author paper, I show how nudging the output of a network changes the relative timing of its oscillators. Those shifts tell us how to adjust their frequencies.",
      "I released the simulation code and 58 tests alongside the paper."
    ],
    image:{src:"/assets/img/phasegrad-fig1_schematic.png",alt:"The network at equilibrium, after a nudge, and the resulting phase shift.",cap:"Figure 1 from the paper."},
    links:[{href:"https://arxiv.org/abs/2604.10272",label:"Paper on arXiv"},{href:"https://github.com/caliburlabs/phasegrad",label:"Code and tests"}]
  },
  {
    slug: "industry-atlas", title: "Industry Atlas", lane: "Mapping & data", when: "2026",
    summary: "Where can I find a machine shop near Cambridge? I built a map that lets me start with a question like that and follow each result back to its source.",
    body: [
      "I brought public registers into one searchable directory. The browser draws over 1.4 million points and loads the details separately, so I can pan around without downloading every record again."
    ],
    image: {
      src: "/assets/img/industry-atlas.jpg", width: 1440, height: 1116,
      alt: "Industrial records across Canada, the United States and Mexico, with a colour for each sector.",
      cap: "North America. Each dot represents a source record. Brighter areas can reflect more complete reporting, and multiple records can refer to the same site."
    },
    local: {
      text: "Around Kitchener and Waterloo, I can narrow the search to one capability, set a radius and save a shortlist. I keep the source and year next to each result so I can check what it actually tells me about the site.",
      src: "/assets/img/industry-atlas-waterloo.jpg", width: 1440, height: 1116,
      alt: "The same app focused on Kitchener, Waterloo, Cambridge and Guelph, with the results limited to the visible region.",
      cap: "The Kitchener area with the directory filtered to the current map view."
    }
  }
];
