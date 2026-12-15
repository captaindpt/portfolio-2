// Public descriptions only. Internal tools have no outbound links.
module.exports = [
  {
    id: "machines", group: "Machines",
    items: [
      { n: "Machine simulator", f: "Turns a CAD model into a browser simulation that shows how close the machine is to tipping." },
      { n: "J1939 simulator", href: "#j1939", f: "Imitates a vehicle controller on the bench so I can test other devices without the vehicle." },
      { n: "Pump cycle viewer", f: "Plots pressure waveforms from a PicoScope so I can compare pump cycles in a browser." },
      { n: "Operator displays", f: "Built machine controls and displays in PLUS+1 GUIDE, CODESYS and Red Lion Crimson." },
      { n: "Controller test bench", f: "A wiring harness and a small program that echoes inputs back to check each connection." },
      { n: "Road sensor cart", f: "I built a pushcart that lets our lab test salt truck sensors on foot." },
      { n: "Calibration tablet", f: "Gives field crews one-tap controls for road and reference plate calibration." },
      { n: "Salt dispenser capstone", f: "Our team is planning a system to measure how much salt a sidewalk tractor spreads." }
    ]
  },
  {
    id: "tools", group: "Engineering tools",
    items: [
      { n: "Drawing to parts list", f: "Reads electrical drawings and drafts a bill of materials. It matched 34 of 36 lines on a blind test." },
      { n: "Fault finder", f: "An AI agent found a fault I’d planted in a machine simulation using only the exported models." },
      { n: "Build automation", f: "Scripts build controller projects and edit displays without opening the vendor apps." },
      { n: "Service ticket analysis", f: "Grouped 576 support tickets into 42 recurring problems for the engineering team." },
      { n: "Machine reports", f: "Combines simulation data and controller code into a Word report for a customer." },
      { n: "Data log recovery", f: "Split a 4.3 million row recording into files Excel could open and checked every part for data loss." },
      { n: "Control code review", f: "A prototype that flags possible safety issues in machine programs for an engineer to review." }
    ]
  },
  {
    id: "ai", group: "AI & open source",
    items: [
      { n: "torch2rtl", f: "Takes a PyTorch model through chip design tools to estimate power, speed and area in about 11 minutes.", href: "https://github.com/captaindpt/torch2rtl" },
      { n: "eda-parse", f: "Parses chip design files and tests how well agents diagnose timing problems.", href: "https://github.com/caliburlabs/eda-parse" },
      { n: "Sorya", f: "Experiments with fine-tuning Llama 2 using QLoRA and running it locally with llama.cpp." },
      { n: "kill-terminalbench", f: "A coding agent I built and tested on Terminal-Bench 2.0 tasks.", href: "https://github.com/captaindpt/kill-terminalbench" },
      { n: "Tesseract", f: "A hackathon project that turns a prompt into a working Claude Agent SDK project." },
      { n: "Zed", f: "Contributed code that helps developers see what the editor’s AI agents are doing.", href: "https://github.com/zed-industries/zed/pull/29115" },
      { n: "apple-mcp", f: "Added Apple Mail support so an assistant can work with mail on a Mac.", href: "https://github.com/supermemoryai/apple-mcp" }
    ]
  },
  {
    id: "people", group: "Tools for people",
    items: [
      { n: "Court rotations", f: "Coaches update the club’s TV from their phones without leaving the court." },
      { n: "Booking alerts", f: "Warns the front desk when a paid court request is about to expire." },
      { n: "Ladder Lab", f: "Lets staff try out player ratings before assigning league divisions." },
      { n: "FrontDesk", f: "A shared dashboard that keeps shift handoffs in sync across devices." },
      { n: "Campus IT assistant", f: "Searches 470+ support pages and respects each department’s access permissions." },
      { n: "Writing assistant", f: "Learns from a founder’s edits and picks examples to guide the next draft." },
      { n: "cousin-bot", f: "My family’s Telegram bot transcribes voice notes in Farsi, English and Kurdish." },
      { n: "Crescentia", f: "I started a group of 20+ students who meet weekly to build things and demo their work." }
    ]
  },
  {
    id: "lab", group: "Home lab",
    items: [
      { n: "FrankenAkai", f: "I rebuilt a MIDI controller into a standalone synthesizer with a Teensy board." },
      { n: "Home PC Hub", f: "A dashboard for waking my PC, checking its vitals and running tasks from my phone." },
      { n: "ESP32-S3 wake board", f: "Custom firmware wakes the PC over USB and shows live readings on a small LCD." },
      { n: "C6-DEV", f: "My KiCad layout for an ESP32-C6 development board. It’s still a design." },
      { n: "Fruit fly brain", f: "A local simulation of the connections between 138,639 neurons in a fruit fly’s brain." },
      { n: "Instinct", f: "A blackjack trainer built on a simulator I checked against published eight-deck results." },
      { n: "Options dashboard", f: "Shows how changes in price, time and volatility affect a multi-leg position." },
      { n: "Zed Tables", f: "A native Mac app for opening spreadsheets straight from Finder." },
      { n: "Engine cutaway", f: "An interactive model for exploring the parts inside a Mazda3 engine." }
    ]
  }
];
