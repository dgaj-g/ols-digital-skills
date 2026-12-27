# J1 Lesson 10, The Packet Journey: where the facts come from (pages opened 26 Dec 2026)

| What the lesson says | Page | What the page says |
|---|---|---|
| A switch joins the things in one network, each on its own cable (star) | https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work (MDN) | Each computer has one cable to the switch, which passes messages on: ten computers, ten cables |
| In a star, one cut cable stops only that one thing | https://en.wikipedia.org/wiki/Network_topology | A cut link to one outer node cuts off only that node; if the centre fails, all fail |
| In a line (bus), the one shared cable is the weak point | https://en.wikipedia.org/wiki/Network_topology | The shared cable is a single point of failure |
| The internet is a network of networks; the web is a service on top of it | MDN page above | Has a section on "a network of networks"; the web is a service built on the internet |
| Cables run from Iceland to Scotland and to Denmark | https://en.wikipedia.org/wiki/FARICE-1 and https://en.wikipedia.org/wiki/DANICE | FARICE-1: Iceland, Faroe Islands, Dunnet Bay in Scotland. DANICE: Iceland to Blaabjerg in Denmark |
| IRIS cable, Galway to Iceland, about 1,700 km | https://www.gov.ie/en/department-of-climate-energy-and-the-environment/press-releases/ireland-a-gateway-to-europe-as-ministers-ryan-and-smyth-welcome-iris-subsea-telecoms-cable-between-galway-and-iceland/ and https://www.lightwaveonline.com/network-design/high-speed-networks/article/14294269/icelands-farice-puts-iris-submarine-cable-in-service | Galway to Þorlákshöfn, in service 2023 |
| Glass fibres carry light | https://en.wikipedia.org/wiki/Fiber-optic_cable | Glass or plastic fibres carry light; glass for long distances |
| Anchors are a danger to sea cables | https://en.wikipedia.org/wiki/Fiber-optic_cable | Cables near the shore have extra armour against boat anchors and fishing gear |
| A message is cut into packets, and each one carries the address it is going to | https://en.wikipedia.org/wiki/Packet_switching and https://en.wikipedia.org/wiki/Transmission_Control_Protocol | Data is sent in packets with a header; the header holds the destination address |
| Packets can take different roads, arrive out of order, and are put back in order | https://en.wikipedia.org/wiki/Packet_switching and https://en.wikipedia.org/wiki/Transmission_Control_Protocol | Packets may take different routes and arrive out of order; TCP rearranges them |
| A lost packet is sent again | https://en.wikipedia.org/wiki/Transmission_Control_Protocol | The sender sends again when its timer runs out |
| A router reads the address and sends the packet on | https://en.wikipedia.org/wiki/Router_(computing) | Reads the destination address in the header, then forwards the packet |
| A LAN covers one place, such as a house or a school | https://en.wikipedia.org/wiki/Local_area_network | A limited area such as a home, a campus or a building |
| A WAN covers a large area | https://en.wikipedia.org/wiki/Wide_area_network | A network over a large area |
| In a ring, one break stops it, unless a second ring runs the other way | https://en.wikipedia.org/wiki/Ring_network | One failure stops a one-way ring; a second ring reroutes at the break |
| In a line (bus), a break in the main cable stops the network | https://savemyexams.com/gcse/computer-science/aqa/20/revision-notes/9-fundamentals-of-computer-networks/fundamentals-of-computer-networks/lan-topologies and https://www.geeksforgeeks.org/what-happens-to-the-bus-topology-if-the-main-cable-is-cut/ (seen as search extracts, pages not opened) | A break in the main cable stops the network. Screens say "stops", never "splits" |
| Sea cables are glass fibre | https://en.wikipedia.org/wiki/Submarine_communications_cable | Modern cables use optical fibre; anchors are listed as an accidental threat |
| A repair ship catches the broken cable with a hook (Hook the cable!) | https://en.wikipedia.org/wiki/Submarine_communications_cable | A repair ship catches the cable with a grapple (read 26 Dec 2026 from a summary of the page, not word for word) |
| Sharks chew cable (Hook the cable!) | the same page | Sharks biting cables have been recorded; it gives no number, so never say that it is common |
| A network card only lets in what has its own address (Slam the door!) | https://en.wikipedia.org/wiki/Promiscuous_mode | In its normal mode a network card drops anything not sent to its own address, except messages sent to everybody or to a group |

No screen may claim how fast a message travels: no page was found for a number.
