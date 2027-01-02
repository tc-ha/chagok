---
title: "Why does the internet send data in small pieces?"
date: 2026-12-28
summary: "Computers use a line only in short bursts. So many users were made to take turns on one line, and data was cut into small pieces so that nobody's long data could hold a turn for too long."
photo:
  file: photo.jpg
  alt: "The long side of a train blocks the road, and in front of it a row of people in helmets wait on motorcycles"
  caption: "Motorcycles wait for a train to clear the crossing, October 2024. When long data is sent whole, the short data behind it waits like this too"
  by: "Mytho Digital"
  source: "https://www.pexels.com/photo/motorcyclists-waiting-at-railway-crossing-39677804/"
  license: "Pexels License"
  license_url: "https://www.pexels.com/license/"
  focus: "50% 34%"
sections:
  - Phones reserve a place
  - An empty place
  - Why cut it up
  - Baran and Davies
  - The price of cutting
  - The right length
  - The engineers' doubts
  - Reservations today
answers:
  - Once connected there is no waiting, which suits the steady flow of speech.
  - While a person is reading and thinking, there is no data to send.
  - A line of text that used to wait 20 seconds now waits only 0.02, if the conditions are right.
  - One was thinking about communication after an attack, the other about quick responses from a computer.
  - You send extra for the addresses, wait in line, resend lost pieces and put them back in order.
  - Too short and the address takes a bigger share. Too long and the data behind it waits longer.
  - It was a method already dropped for being slow and expensive, and phone calls had little to gain from it.
  - Where even a few milliseconds late is too late, as in a power grid, a place is set aside in advance.
marks:
  - The internet sends data in pieces so that many people can take turns on a single line.
  - Even while the two people on a call are saying nothing, no one else can use their place.
  - The time a person spends reading stays the same and only the sending time shrinks, so the faster the line, the emptier the reserved place.
  - Cutting data up creates gaps in which short data can slip in, even while long data is being sent.
  - Baran and Davies arrived at the method of cutting data up and passing it along without knowing of each other's work.
  - Cutting data up saves on lines, but it gives the switches and computers more work to do.
  - As lines get faster, even a long packet passes quickly, so packets can be made longer.
  - When lines are expensive and computing is cheap, it is better to cut data up and share. When lines are cheap and computing is expensive, it is better to reserve in advance.
  - Reserving in advance has not disappeared. It survives for carrying data that must not be late.
terms:
  packet: a piece of data with a limit on its length, carrying the destination address and control information
  switch: a device placed where several lines meet, which decides which line an incoming signal or piece of data goes out on
  circuit switching: reserving a place that connects the two ends until the communication is over
  store and forward: a switch takes data in, keeps it in memory, and sends it out when the outgoing line is free
---

The internet sends data in pieces so that many people can take turns on a single line. Computers send data in occasional short bursts and are quiet the rest of the time. If you keep a place on the line reserved for one person, that place is almost always empty. So no place is reserved in advance, and a computer uses the line whenever it has data to send. But if some computer sends very long data, the data behind it has to wait until all of it has gone by. To shorten this wait, a limit was put on how much can be sent at once.

A piece of data like this, with a limit on its length and carrying the destination address and control information, is called a **packet**. This post looks separately at two decisions: not to reserve a place in advance, and to cut data into pieces. They were made for different reasons. After that it looks at the price of cutting data up, and at why telephone engineers doubted the idea.

## The telephone holds a place until the call ends

The telephone network of the 1960s reserved a place for every call. When you placed a call, a **switch** connected the caller and the person called. A switch is a device placed where several lines meet, which decides which line an incoming signal goes out on. Many calls travel together over the thick lines between cities, but each call has a fixed share, and only the two people on it use that share until the call ends. This method is called **circuit switching**.

It suits speech well. Once a place is reserved, there is no waiting in line along the way. What was said first arrives first, and the gaps between words come through as they were. Where to send it was settled when the call was placed, so there is no need to put an address on each bit of speech.

In exchange, you also pay for the time you don't use. Even while the two people on a call are saying nothing, no one else can use their place. In ordinary conversation, one person is speaking for about one-third of the time.[^roberts-voice] So the place in one direction is empty for about two-thirds of it. On most lines, the telephone companies accepted this waste.[^tasi]

## A computer hardly uses the place reserved for it

In the 1960s, people began connecting to a single computer from far away over telephone lines, many of them at a time. When studies published in 1969 measured such connections, the person's side was sending data for 5% of the connected time, and the computer's side for about 30%.[^chu] The rest of the time, the person was reading or thinking about what to do next.

As lines get faster, the empty time grows. A common terminal of the day printed about 10 characters a second.[^baud] With made-up numbers, say one person wants to receive and read 2,000 characters once every 20 seconds. On the slow terminal that takes 2,000 ÷ 10 = 200 seconds, so the line never rests. Now use a line that sends 50,000 bits a second. One character is 8 bits.

1. 2,000 characters are 2,000 × 8 = 16,000 bits.
2. Sending them takes 16,000 ÷ 50,000 = 0.32 seconds.
3. The share of the 20 seconds in which the line is used is 0.32 ÷ 20 = 0.016, or 1.6%.

The time a person spends reading stays the same and only the sending time shrinks, so the faster the line, the emptier the reserved place. The earlier 30% and this 1.6% are so different because the speed of the line and the way it is used are different.

If 30 people share the same line, it is busy 1.6% × 30 = 48% of the time. On average, one line has room for 30 people. But if all 30 ask for their text at the same instant, the last person gets all of it only after 0.32 × 30 = 9.6 seconds. Sharing saves on lines, and this kind of waiting is the price. How long the wait is gets worked out later.

![Twenty seconds drawn as a horizontal bar. At the top, one person holds the line and only 1.6% of it is filled. At the bottom, 30 people share it, and thirty short, scattered blocks take up 48%.](idle-line.svg "How much of 20 seconds a line is in use. The proportions match the calculation in the text")

To share, you must not reserve places in advance. When there is data to send, it goes to a nearby switch. The switch takes it in, keeps it in memory, and sends it out when the outgoing line is free. This method is called **store and forward**. Since the two people have not been connected beforehand, the switch has to be able to tell from the data alone which line to send it out on. So every piece of data carries its destination address.

Store and forward is a method the post and the telegraph had long been using. Lawrence Roberts, who was in charge of planning the ARPANET, a network that comes up later, also wrote that the packet was less an invention than the reuse of a method more than 100 years old.[^roberts-history] But telegrams were passed along whole, and the internet passes data along in pieces. There is a separate reason for that difference.

## The reason for cutting is the wait of the data behind

Say two people are sending data over a line of 50,000 bits a second. One sends a file of 1,000,000 bits, and right behind it the other sends a single line of text, 1,000 bits. These numbers are made up too, and the length of the addresses is left out for now.

Sent whole, the file takes 1,000,000 ÷ 50,000 = 20 seconds to go out. The line of text waits for all 20 of those seconds, even though it needs only 1,000 ÷ 50,000 = 0.02 seconds to go out itself.

Now cut the data into pieces of 1,000 bits and let the switch alternate between the two people's pieces. The file's first piece takes 0.02 seconds to go out, and the line of text goes right after it. The file gave up one turn, so it finishes in 20.02 seconds. The line of text saves nearly 20 seconds, and the file loses 0.02.

![At the top, the file is sent whole. The short line of text goes out only after all of the long file. At the bottom, the data is cut up and sent in turns. The line of text goes out right after the first piece of the file.](short-waits.svg "This figure shows the order, so the lengths are not to scale")

This result has a condition. Cutting data up creates gaps in which short data can slip in, even while long data is being sent. But cutting alone does not put the short data into those gaps. If the file's 1,000 pieces are already in line and the switch sends things out only in the order they came, the line of text waits behind them for the same 20 seconds. So one of two more things is needed.

- **The switch splits the line.** It keeps a separate queue for each sender and takes from them in turn. The calculation above is for this case.
- **The sending computer sends a little at a time.** Instead of pouring in all the pieces of the file at once, it sends them as replies come back saying they arrived. That keeps the queue short. On today's internet, a program inside your computer called TCP controls the speed this way.[^tcp]

Neither method works for data sent whole, because once it starts going out you have to wait until the end. Only when it is cut up can the order be changed.

Cutting data up also makes it faster when it has to pass through several switches. If a file is passed along whole, like a telegram, a switch can send it out on the next line only after receiving all of it. Over four links that takes 20 × 4 = 80 seconds. Cut it up, and the switch sends the first piece out on the next line as soon as it has it, while receiving the pieces behind. The first piece takes 0.02 × 4 = 0.08 seconds to cross four links, and the remaining 999 pieces take 999 × 0.02 = 19.98 seconds to arrive behind it, so everything is done in 20.06 seconds.

![At the top, the file is passed along whole. The four links work one after another for 20 seconds each, taking 80 seconds. At the bottom, it is passed along in pieces. The four links work together at almost the same time, finishing in 20.06 seconds.](four-links.svg "The colored parts are the times when that link is carrying the file. Both cases are store and forward. This is not a comparison with a telephone line connected in advance")

## Baran and Davies arrived at the same method separately

In the 1960s, two people designed this method: Paul Baran at the RAND Corporation in the United States and Donald Davies at the National Physical Laboratory in Britain. The problems they were trying to solve were different.

With money from the US Air Force, Baran studied a network in which the surviving sites could still communicate after an enemy attack, and published it in reports in 1964.[^baran] If all the lines are gathered at one switch in the center, destroying that one switch cuts everyone off. So Baran connected the lines like a net. Each switch looks at how many times passing data has been handed on, and learns from that which line is closer to a destination. If the closest line is busy or cut, it sends the data on the next closest.

![On the left, a network gathered at the center. When the central switch is destroyed, all eight outer sites are cut off. On the right, a network connected like a net. Even when the central switch is destroyed, data can go around by the green path.](mesh.svg "The dots are switches and the lines are communication lines")

What made it survive attack was this net and the choosing of paths. Baran's report gives a separate reason for dividing data into pieces of a standard size. Users who each need a different speed can share one fast line, and the switches can be made simpler and faster.[^baran-block] Even in a network meant for a nuclear attack, the reason for dividing the data was to share lines.

Davies started from the problem of telephone lines being wasted when many people share a computer. Davies came up with the design in the fall of 1965, and the proposal of June 1966 called the pieces packets.[^davies] Davies learned of Baran's reports only after circulating this design to several places.[^independent] Baran and Davies arrived at the method of cutting data up and passing it along without knowing of each other's work. They differed in how paths were chosen. Baran had every switch along the way choose the path, while Davies had the path decided at the first switch and written in the packet.

The claim that the internet was built to survive nuclear war is a story mixed up with Baran's research. Baran's network was never built. The network that led to the internet is the ARPANET, which opened in 1969 with money from a research agency of the US Department of Defense, and the purpose stated by the people who built it was to connect the computers of research institutions so they could be shared.[^rumor] There was, however, at least one person on the side providing the money who thought it would be useful for commanding forces under a nuclear threat.[^lukasik]

## Cutting data up has four costs

Cutting data up saves on lines, but it gives the switches and computers more work to do.

**First, every piece carries an address and control information.** Davies's packet used 16 characters to write where it came from, where it was going and the path it would take, and 1 character for the packet's type and size.[^header] A packet was at most 128 characters, so it could hold up to 128 - 17 = 111 characters of data. Even when full, you send an extra 17 characters for every 111 characters of data, about 15% more. Something a telephone call settles once, when it is connected, is repeated for every piece.

**Second, packets wait in line.** Since no places were reserved, many people's packets can arrive at once. With t as the time to send one packet and ρ as the share of the time the line is busy, Davies calculated the average wait as t ÷ 2 × ρ ÷ (1 - ρ). The formula is for the case where all packets have the same length, they arrive at random times independently of one another, and there is one outgoing line.[^queue]

- When the line is 50% busy, it is t ÷ 2 × 0.5 ÷ 0.5 = 0.5t.
- When the line is 80% busy, it is t ÷ 2 × 0.8 ÷ 0.2 = 2t.
- When the line is 95% busy, it is t ÷ 2 × 0.95 ÷ 0.05 = 9.5t.

![When the line is 50% busy, a packet waits for the time it takes to send 0.5 packets. At 80% it is 2 packets, at 90% it is 4.5, and at 95% it is 9.5.](queue.svg "Averages from Davies's formula. When packets arrive all at once, the wait is longer than this")

The line that 30 people shared earlier was only 48% busy, so its average wait is short. Take on more people until it is 95% busy, and the wait is almost five times what it is at 80%. Davies decided to leave some slack so that lines would not be more than 80% busy. Even a shared line has to be left empty some of the time.

**Third, packets get lost.** When the line of waiting packets grows until the switch's memory is full, there is nowhere to put a new one. On today's internet, the routers that do the job of switches throw such packets away. The network tries its best to deliver but does not promise to.[^besteffort] For data that must not have anything missing, such as files, TCP on the computers at both ends takes care of it. The receiver sends back replies for what it has received, and if a reply does not come in time, the sender sends that piece again. Simply resending on a crowded path would clog it further, so it also slows down. For data where a late piece is useless, as in a live call, the piece may not be resent at all.

**Fourth, the order changes.** If pieces of the same file take different paths, a piece that left later can arrive earlier. TCP numbers the data, and the receiver keeps the rest in memory until the missing piece arrives, then puts everything in order.

## A packet must be neither too short nor too long

Looking only at the first cost, longer packets are better, because the burden of 17 extra characters is spread over more data. Looking only at the wait, shorter is better. The packet in front has to be short for the one behind it to go out soon. So the length is set somewhere between the two.

Baran proposed about 1,024 bits, and Davies's limit was also 128 × 8 = 1,024 bits. Davies chose it because most of the messages people exchange with computers are under 100 characters. Short messages can go in short packets, so 128 characters is only a limit. Davies added that the right length could be decided only by actually using the network.[^size]

On today's internet, packets are usually up to 1,500 bytes. That is how much Ethernet, a widely used communication standard, can carry at once.[^mtu] 1,500 bytes is 1,500 × 8 = 12,000 bits, about twelve times what it was in the 1960s. Even so, the packet behind waits far less.

- Time for 1,024 bits to pass on a line of 50,000 bits a second: 1,024 ÷ 50,000 = about 0.02 seconds
- Time for 12,000 bits to pass on a line of 1 billion bits a second: 12,000 ÷ 1,000,000,000 = 0.000012 seconds

As lines get faster, even a long packet passes quickly, so packets can be made longer. Thanks to that, the share taken by addresses and control information has shrunk. Information such as the internet address and TCP's numbers usually takes 40 bytes, so it is 40 ÷ 1,500 = about 2.7%.

![The share taken by addresses and control information is 89% when sending two characters in the 1966 design, 13% when its 128 characters are full, and 2.7% when today's 1,500 bytes are full.](header.svg "Each bar is one packet. Packets of different lengths are drawn at the same width")

## The telephone engineers had grounds for doubt

Baran could not persuade AT&T, which ran the American telephone network. As Baran remembered it, someone at AT&T said that it could not possibly work, and that even if it did, they were not about to let anyone create a competitor to themselves.[^osterman] Tone aside, there were four reasons for doubt on technology and cost alone.

**It was a method already dropped.** In the telegraph, people in the middle sorted the telegrams and decided the next leg, so it was slow and expensive. The situation changed when there were computers that could do this job cheaply. Roberts put the condition like this. When lines are expensive and computing is cheap, it is better to cut data up and share. When lines are cheap and computing is expensive, it is better to reserve in advance. Roberts estimated that for communication between people and computers, these costs crossed over in 1969.[^roberts-cost] When Baran was trying to persuade AT&T, it was still the early 1960s. After that, lines got cheaper too, but computing got cheaper faster. Roberts wrote that over the 9 years from 1969, the cost of memory and switching fell to one-thirtieth of what it had been relative to the cost of lines.

**Telephone calls of the day could not pass through many switches.** Long-distance calls were sent by turning the loudness of the sound into the strength of an electrical signal. In a signal like this, noise builds up every time it is handed on, so the telephone network kept any call from passing through more than five switches.[^five] In Baran's net a call could pass through many more. Baran's answer was to turn it into 0s and 1s before sending. Even if the signal gets a little blurred, a switch only has to tell whether it is a 0 or a 1 to make a fresh signal and send it on.

**The telephone company had little to gain.** A person speaking uses one-third of the reserved place. Even if you removed all the empty time, you could use the line only up to 3 times as much. For communication between people and computers, Roberts reckoned it could usually be used up to 15 times as much.[^roberts-voice] As we saw earlier, this number depends on the speed of the line and how it is used, so it should be read as a rough figure. Still, the difference is clear. For a company that had already built its whole telephone network, a gain of 3 times at most was a weak reason to build a new one.

![Human speech uses one-third of the reserved place, and text exchanged with a computer uses one-fifteenth.](voice-data.svg "Rough figures given by Roberts in 1978")

**It looked as if the switches would run out of memory.** Roberts wrote that this worry soon disappeared as the ARPANET ran well. But the early ARPANET really did have a flaw that resembled it. When the memory of the switch at the receiving end filled up with data whose pieces had not all arrived, and the memory of the switches before it also filled up so that the missing pieces could not get in, each waited for the other to give way, and everything stopped. Leonard Kleinrock, who studied the ARPANET, explained that there was a logical error in the rules that controlled the flow of data.[^lockup]

## Reserving in advance is still used today

On a shared line you cannot know in advance how long you will wait. One place where this matters is the power grid. The signal to cut off the part where a fault has occurred has to arrive within 4 to 10 milliseconds in one direction.[^detnet-use] Even if the average is short, the line cannot be used if the queue occasionally grows long.

In 2019, the body that makes the internet's technical standards published a document on how to reserve a place in advance for such data on a network that carries packets. The path is fixed, and every switch on it sets aside part of its line and memory. When the reserved place is empty, other packets may use it. The method was made for networks run by a single organization, such as one company's, rather than for the whole public internet.[^detnet] It puts the telephone's reservations and the packet's sharing together in one network. Reserving in advance has not disappeared. It survives for carrying data that must not be late.

The question at the start can be answered this way. Computers use a line only in short bursts, so it is better for many to share it. To keep one person's long data from holding up everyone on a shared line, there have to be gaps where the order can change, and those gaps appear only when the data is cut up. This method became worth using when attaching addresses, making packets wait in line and looking after lost pieces came to cost less than what was saved on lines.

[^roberts-voice]: Lawrence G. Roberts, "The Evolution of Packet Switching", *Proceedings of the IEEE*, vol. 66, no. 11 (November 1978), p. 1312. The one-fifteenth is worked backward from the statement that the line could be reduced by up to 15 times. Roberts was then at Telenet, a packet communications company, and may therefore have seen packets in a favorable light.
[^tasi]: Very expensive lines, such as the undersea cables across the Atlantic, were different from the early 1960s. They used a device (TASI) that fitted other calls into the gaps when a person was not speaking. English Wikipedia article "Time-assignment speech interpolation".
[^chu]: Wesley W. Chu, Alan G. Konheim, "On the Analysis and Modeling of a Class of Computer Communication Systems", *IEEE Transactions on Communications*, vol. COM-20, no. 3 (June 1972), p. 645. It reports the results of two studies published in 1969, by Jackson and Stubbs and by Fuchs and Jackson. I have not seen the originals of those two studies, and the 1972 paper does not give the speed of the lines measured.
[^baud]: The US National Bureau of Standards technical report "Review of Computer Networking Technology" (NBS Technical Note 804), comparing several measurements, took the terminal speed as 110 baud. One character uses 11 signals, so that is 10 characters a second.
[^roberts-history]: Roberts's paper above, pp. 1307, 1308.
[^tcp]: RFC 9293, "Transmission Control Protocol (TCP)" (2022). Cutting up and numbering the data, resending when there is no reply, and slowing down when the network is crowded are all described as TCP's job. There are now also routers that keep separate queues.
[^baran]: Paul Baran, *On Distributed Communications: I. Introduction to Distributed Communications Networks*, RAND Corporation report RM-3420-PR (August 1964). The shape of the net is on pp. 1-9, and the choosing of paths on pp. 23-33. Baran had first explained it to the Air Force in the summer of 1961.
[^baran-block]: Baran's report above, pp. 20-23. Baran called the pieces standard message blocks.
[^davies]: D. W. Davies, *Proposal for a Digital Communication Network*, National Physical Laboratory, UK (June 1966), p. 10. The events of 1965 are on p. 1308 of Roberts's paper above. The account that waste was the starting point follows M. Campbell-Kelly, "Data Communications at the National Physical Laboratory (1965-1975)", *Annals of the History of Computing*, vol. 9, no. 3/4 (1988).
[^independent]: Roberts's paper above, p. 1308. Baran also said in a 1990 interview that Davies had not known of Baran's work. There is also a claim that Kleinrock established the theory before both of them, but several people, including Davies, did not accept it. This post does not go into that dispute.
[^rumor]: Barry M. Leiner et al., "A Brief History of the Internet" (Internet Society). Its footnote 5 calls the nuclear war story a false rumor that came from the RAND study. Roberts, Kleinrock, Vint Cerf and Robert Kahn, who are among its authors, built the ARPANET or the internet themselves. Roberts's 1978 paper, p. 1308, also says the aim was to connect the computers of research institutions.
[^lukasik]: This is Stephen Lukasik, who became deputy director in 1967 and later director. Stephen J. Lukasik, "Why the Arpanet Was Built", *IEEE Annals of the History of Computing*, vol. 33, no. 3 (2011). I could not see the original, so I confirmed this through the quotation in the English Wikipedia article "ARPANET" and a message Steve Crocker wrote to the internet history mailing list in February 2019.
[^header]: Davies's proposal above, p. 16.
[^queue]: Davies's proposal above, p. 15. Filling lines to only 80% does not follow from the formula. It is an assumption Davies chose. The total delay calculated on this assumption averaged 20 milliseconds, and the goal was that it should almost never exceed 100 milliseconds (pp. 10, 16).
[^besteffort]: A principle set by Robert Kahn, in "A Brief History of the Internet" above. In the early ARPANET the switches checked with one another and took responsibility for delivery. The computers at the two ends took over this responsibility only with the internet, which came later.
[^size]: Davies's proposal above, pp. 10, 11, and Baran's report, p. 21. Baran does not say in this report why 1,024 bits was chosen. Davies's 1966 proposal already mentions Baran's reports. The English Wikipedia article "Packet switching", citing a book by the historian Janet Abbate, says that Davies's first design was the same size too, but I have not seen the manuscript Davies wrote in 1965.
[^mtu]: RFC 894, "A Standard for the Transmission of IP Datagrams over Ethernet Networks" (1984). Why Ethernet settled on exactly 1,500 bytes is not covered here. The 40 bytes are the 20 bytes used by IPv4 plus the 20 bytes used by TCP when no extra options are used.
[^osterman]: Interview with Paul Baran, Charles Babbage Institute OH 182 (March 5, 1990, conducted by Judy O'Neill), p. 20. These are words Baran recalled about 30 years later, and I have not confirmed any record on AT&T's side. The speaker's name is Jack Osterman.
[^roberts-cost]: Roberts's paper above, pp. 1307, 1309, 1311. This paper does not say what distances and equipment were assumed in the comparison. It points to another article Roberts wrote in 1974, which I have not seen.
[^five]: The Baran interview above, p. 17. Baran said the number of switches was five.
[^lockup]: Leonard Kleinrock, "Principles and Lessons in Packet Communications", *Proceedings of the IEEE*, vol. 66, no. 11 (November 1978), p. 1324. The statement that the worry about memory soon disappeared is on p. 1308 of Roberts's paper above.
[^detnet-use]: RFC 8578, "Deterministic Networking Use Cases" (2019), the section on electric utilities. It also says that many power companies still use dedicated networks and are trying to move to networks that use packets.
[^detnet]: RFC 8655, "Deterministic Networking Architecture" (2019), sections 1 and 3.
