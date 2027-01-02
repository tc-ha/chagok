---
title: "When a call comes in, how does the network find your phone?"
date: 2026-12-29
summary: "The network does not know which base station an idle phone is near. A phone reports only when it leaves a wide area, and when a call comes in, the network calls for it from every base station in that area."
photo:
  file: photo.jpg
  alt: "In the middle of a tightly packed crowd of king penguins, one holds its beak up to the sky"
  caption: "A king penguin colony, January 2024. With no nests, the birds' positions shift little by little, so a bird back from the sea calls out to find its mate"
  by: "Nico Marín"
  source: "https://www.pexels.com/photo/colony-of-penguins-26045363/"
  license: "Pexels License"
  license_url: "https://www.pexels.com/license/"
  focus: "50% 32%"
sections:
  - Number and place
  - The whole city
  - Reporting every cell
  - How big an area
  - Asleep, then awake
  - The silent phone
  - An area for each person
  - The last cell first
answers:
  - The current area is not in the number. It is in the record that the number leads to.
  - However finely the cells were divided, the pages each cell had to send stayed the same.
  - Reporting means transmitting, and most of the locations reported are never used.
  - Boundary crossings fall more and more slowly, so there is a size at which the two costs add up to the least.
  - The phone and the network calculate from the same number, so both know when the phone will wake.
  - So even a phone that isn't moving reports once every set period.
  - Since 4G, each phone gets its own list made up of several small areas.
  - For messages that can wait, one cell is tried first. For phone calls, all cells are tried at once.
marks:
  - The network does not know exactly where an idle phone is.
  - A mobile number tells the network whose record to look up, not where to connect.
  - If the network has no idea where a phone is, it has to call for it from every cell in the city.
  - If a phone reports every time it changes cells, it spends the whole day reporting locations nobody is looking for.
  - Double the side of the area and the number of reports is halved, but the number of cells to page is multiplied by four.
  - A phone keeps its receiver off almost all the time and turns it on only briefly, at set moments, to check whether it is being called.
  - From the network's side, a sleeping phone and a phone with its battery out are equally silent.
  - The right size for an area depends on how much that person moves and how often they are contacted.
  - To page fewer cells, you have to accept the time it takes to page again when the first try misses.
terms:
  base station: equipment that exchanges radio signals with phones and connects them to the network
  cell: one patch of ground covered by a base station's radio signal
  paging: the network sending out a phone's number by radio in order to find that phone
  location area: a group of cells within which a phone can move without reporting
---

The network does not know exactly where an idle phone is. What it knows goes only as far as a wide area made up of dozens of cells. When a call comes in, the network calls for the phone from every base station in that area, and only when the phone answers does it learn which base station the phone is near.

Here, a **base station** is equipment that exchanges radio signals with phones and connects them to the network, and a **cell** is one patch of ground covered by a base station's radio signal. In this post, knowing a phone's location means knowing which cell it is in. That is different from the location a map app measures by satellite. While you are on a call or using the internet, your phone is exchanging signals with a cell, so the network knows the cell. The question is the phone sitting in your pocket.

Why use a method that looks so crude? This post works through what happens when the network knows nothing about the location and what happens when it always knows exactly, adds up the cost of each, and follows how the answer comes out as an area.

## A mobile number does not tell you a place

A landline number is tied to a place. Each number has its own telephone line, and the end of that line does not move. The number alone tells you where to connect, so there is no separate job of finding the other person.

A mobile phone goes from Seoul to Busan with its number unchanged. So the phone company keeps a record for each number and notes which area the phone is in now. When a call comes in, it looks up this record first.[^registers] A mobile number tells the network whose record to look up, not where to connect.

![When a call is placed, the number is used to look up a record, and the phone is paged in the nine cells of the area written in the record. An answer comes from the one cell where the phone is.](lookup.svg "Narrowing down from number to record, from record to area, from area to cell")

So who updates this record, and how accurate does it need to be? For the record to be accurate, the phone has to report often. If the phone does not report, the network has to search widely. Let us start with the case where nothing is reported.

## The first plan was to call across the whole city

When the network sends out a phone's number by radio in order to find that phone, it is called **paging**. In January 1979, engineers at Bell Labs in the United States published papers describing the design of a telephone network made of cells. One of them explains that the name paging comes from the page, a person whose job was to walk around calling out a name to find someone.[^amps]

This design assumed that the network does not know which cell in the city a phone is in. If the network has no idea where a phone is, it has to call for it from every cell in the city. The phone listens to the base station with the strongest signal, and when its own number comes up, it picks the base station it hears best at that moment and answers.[^monitor] The base station that receives the answer is the cell the phone is in.

This is very easy on the phone. It can move around without doing anything except listen. But the paper pointed out the limit right away. Take the paper's estimate that each user is paged 0.8 times an hour in the busy hour, and work it out for a city with 100,000 users.

1. Pages per hour: 100,000 × 0.8 = 80,000.
2. Pages per second: 80,000 ÷ 3,600 = about 22.
3. Since the network does not know which cell a phone is in, every cell has to send out the same 22.

To carry more calls, you can divide the cells more finely. Cells that are far apart can reuse the same frequency, so the smaller and more numerous the cells, the more people can talk at once. That is the reason the land was divided into cells. But it does nothing for paging. Go from 10 cells to 100 and each cell still sends 22 pages a second, while for the city as a whole what was about 220 a second becomes about 2,200.

![A city divided into four large cells and a city divided into sixteen small ones. Calls are shared among the cells, so the load on each cell falls, but each cell sends 22 pages a second in both cities.](split.svg "Dividing the cells shares out the calls, but paging cannot be shared out")

As users increase, the pages each cell has to send increase at the same rate. The radio capacity a single cell can spend on paging is fixed, so at some point it clogs.

## If it reports every cell, the phone gets no rest

Now go to the opposite extreme. If a phone reports every time it changes cells, the network always knows the exact cell. When a call comes in, it only has to page that one cell.

A phone knows when it has changed cells. Each base station repeats its own number over the air, so the phone can tell when a different base station becomes the one it hears best. But if the phone only listens, the network does not find out. The reason is the same as why a radio station does not know who is listening: the receiving side sends out no radio signal. To report, the phone has to transmit on purpose.

This is not cheap. By the rough figures in a 2013 article from the network equipment maker Alcatel-Lucent, a 4G phone uses about 800 milliwatts when transmitting and 5.5 milliwatts on average when idle.[^power] 800 ÷ 5.5 = about 145 times as much. The network, too, has to update its record each time it gets a report.

The bigger problem is that most of the locations reported this way are never used. Think of someone who changes cells 100 times a day and is contacted 10 times. Of the 100 reports, only the 10 locations that were current when a call arrived are used, and the other 90 are overwritten by a new location before anyone needs them. If a phone reports every time it changes cells, it spends the whole day reporting locations nobody is looking for.

Put the two extremes side by side. If the phone doesn't report, the network has to page a lot. For the network to page little, the phone has to report a lot. The method in between is the area. Cells are grouped together, and the phone reports only when it leaves its group. When a call comes in, the network pages every cell in the group it last heard about.

![On the same walk, reporting every cell means five reports and paging one cell. Reporting only on leaving the area means one report and paging nine cells. Without reporting, all thirty-six cells are paged.](extremes.svg "The red line is the path walked and the dots are where the phone reported. The shaded squares are the cells paged when a call comes in")

A group of cells within which a phone can move without reporting is called a **location area**. Base stations also broadcast the number of the area they belong to. The phone transmits only when the area number it hears differs from the one it last reported. NMT, the Nordic mobile telephone network that opened in 1981, is recorded as paging this way,[^nmt] and later networks have used the same method under different names.

## As the area grows, the cells to page grow with the square

So how many cells should be grouped together? A simple calculation shows the shape of the answer. The numbers are made up.

- The cells are laid out like a checkerboard, and the area is a square.
- The phone changes cells 100 times a day and is contacted 10 times.
- One report costs as much as 10 pages in one cell. Reporting is set higher because the phone has to wake up and exchange signals, and the record has to be updated.[^ten]

Let the side of the area be 4 cells.

1. Moving in a straight line, the phone leaves the area once for every four cell changes. Reports per day: 100 ÷ 4 = 25.
2. The cost of reporting is 25 × 10 = 250.
3. The area holds 4 × 4 = 16 cells. Each contact means paging in 16 places, so the cost of paging is 10 × 16 = 160.
4. Together that is 250 + 160 = 410.

Repeat the same calculation with different side lengths and you get the figure below.

![With an area 1 cell on a side the cost is 1,010, with 2 cells 540, with 3 cells 423, with 4 cells 410, with 5 cells 450, with 6 cells 527, and with 8 cells 765.](cost.svg "The blue part is the cost of the phone reporting, the orange part the cost of the network paging")

Small areas are expensive because of reporting, and large areas are expensive because of paging. In between there is a cheapest size. If the city is 20 cells on a side, paging the whole city costs 10 × 400 = 4,000. That is about ten times the cost for an area 4 cells on a side.

The two costs change at different speeds. Double the side of the area and the number of reports is halved, but the number of cells to page is multiplied by four. That is because the distance to the edge of the area goes with the length of its side, while the number of cells in it goes with its surface. The gain from making the area bigger keeps shrinking and the loss keeps growing, so at some size you have to stop.

The problem of the city we saw earlier is solved as well. Divide the 100,000 users evenly among ten areas, and the 22 pages a second in each cell drop to 2.2. Real networks went this way too. In 1995 the technical journal of the Norwegian telephone company wrote that at first, with few subscribers, there is no reason to divide the network into several areas, but that as subscribers increase, it is divided into more areas to reduce paging.[^telenor]

Some people have measured actual sizes. In measurements published by researchers in 2015, the 4G networks of one large city had areas of 10 to 30 square kilometers within the city. As a square, that is about 3 to 5.5 kilometers on a side. A single cell was typically about 2 square kilometers.[^measure]

## The phone sleeps and wakes only at agreed moments

Even when the area limits which cells to page, the phone still has to be listening. But keeping the receiver on all the time is expensive too. By the same rough figures, a 4G phone uses about 500 milliwatts when receiving. That is about 90 times the 5.5 milliwatts it averages when idle. In other words, an idle phone is not listening the whole time.

A phone keeps its receiver off almost all the time and turns it on only briefly, at set moments, to check whether it is being called. In the 4G standard, these moments come around with a cycle of 0.32, 0.64, 1.28 or 2.56 seconds.[^cycle] On a network that has chosen 1.28 seconds, the phone wakes once every 1.28 seconds.

If the network called at just any time, a sleeping phone would not hear it. So the network also has to know when the phone wakes. They do not need to exchange messages to agree on this. The phone and the network just have to do the same calculation with a number they both know, one that is different for every subscriber.

1. Time in 4G is divided into slots of 0.01 seconds, and the base station keeps announcing which slot it is now. 1.28 seconds is 128 slots.
2. Take the remainder when the subscriber number is divided by 1,024. Say that for someone it comes out as 300.
3. The remainder when 300 is divided by 128 is 44.
4. Each time the 128 slots come around, this phone wakes in slot 44. The network, too, calls this phone only in slot 44.

Everyone's remainder is different, so the slots in which phones wake are spread out. That also makes it rarer for one cell to have to call many people at once. A phone that has woken looks to see whether a list of numbers being called appears, and if its own number is not on it, it goes straight back to sleep. If its number is there, it sends an answer to the cell it was listening to. Only then does the network learn which cell the phone is in.

![The phone wakes once every 1.28 seconds. When a call arrives at 0.9 seconds, the network waits 0.82 seconds, until the phone next wakes at 1.72 seconds, and then calls it.](sleep.svg "This phone wakes at 0.44, 1.72 and 3.00 seconds. The time it is awake is drawn longer than it really is so that you can see it")

Here too there is a trade-off. If calls arrive at random, the wait until the next waking moment averages 1.28 ÷ 2 = 0.64 seconds. Double the cycle and the phone wakes half as often, but the wait doubles. The few seconds between placing a call and hearing it ring include this time spent searching and waiting.[^ring]

## You cannot tell whether a silent phone is asleep or off

Having the phone report only when it leaves the area opens up one gap. When a phone has said nothing for a long time, you cannot tell whether it is sitting still inside the area or has become unable to report. When you switch a phone off, it reports that it is leaving and then turns off. But if the battery suddenly comes out, or the phone goes underground where no signal reaches, there is no chance to report. From the network's side, a sleeping phone and a phone with its battery out are equally silent.

Left like that, the network would go on calling for a vanished phone forever. So a phone reports that it is still here once every set period, even if it has not moved. The default in the 4G standard is 54 minutes. The network adds 4 minutes to that, and if it has heard nothing for 58 minutes, it stops calling for the phone.[^timer]

![If the battery comes out right after the phone has reported, the report due at 54 minutes never arrives. The network stops calling for it at 58 minutes.](silent.svg "The case of a phone that vanishes right after reporting. Until 58 minutes have passed, every incoming call is paged across the whole area for nothing")

On a network that uses the default, even a phone left unused on a desk all day reports 24 × 60 ÷ 54 = about 26 times. Shorten the period and there is less paging for nothing, but the phone reports more. The trade-off we saw in the size of the area shows up again in time.

## The boundary of the area can differ from person to person

If everyone has the same areas, people who live on a boundary lose out. If your home is in area A and the shop across the street is in area B, you have to report every time you cross the street. You are only going back and forth between two cells, and yet it is no different from reporting every cell.[^pingpong] However large you make the areas, the boundary has to run somewhere, so this will happen to someone.

4G networks divide the land into small areas and give each phone its own list of them. A list can hold up to 16 areas.[^list] The phone moves among the areas on its list without reporting, and reports only when it enters an area that is not on the list. At that point the network can make a new list with the area just entered at its center. The boundary the phone just crossed is then inside the new list, so there is nothing to report if it goes back.

![With fixed areas, crossing back and forth over the boundary means four reports. With a list, the phone reports once when it first enters the new area, and since the new list includes both areas, it does not report again.](list.svg "Someone who crosses the street four times. The red dots are the moments the phone reported")

If lists differ from person to person, their sizes can differ too. Changing the numbers in the earlier calculation shows why they should.

- **Someone who moves a lot:** with the same 10 contacts but 800 cell changes a day, the cheapest side grows from 4 cells to 7.
- **Someone who is contacted a lot:** with the same 100 cell changes but 40 contacts, the cheapest side shrinks to 2 cells.

The right size for an area depends on how much that person moves and how often they are contacted. Lists make it possible to reflect that difference. The standard, however, only says that a list can be given. How to make it is up to the phone company. I found no source that says how far lists are actually tailored to each person.

## Calling the last known cell first is cheap but can be slow

Smartphones have greatly increased the load on the side that does the calling. An idle phone has to be called not only for phone calls but also when a message or an app notification arrives. In figures made public in 2013 for a large city served by one American phone company, paging made up 28.7% of the signaling handled by the equipment that manages phones' locations and connections. The signals by which phones report that their area has changed made up 4.9%.[^share]

To page even fewer cells, you can start with the places the phone is likely to be rather than the whole area. The likeliest place is the cell it was last connected to. A phone on a desk or by a bed has usually not gone anywhere. With made-up numbers, say the area has 100 cells and there is an 80% chance that the phone is still in its last cell.

1. First, page only the last cell. This always costs 1 cell.
2. If there is no answer, page again across all 100 cells of the area. That happens 20% of the time, so on average it costs 100 × 0.2 = 20 cells.
3. Together the average is 1 + 20 = 21 cells. Compared with the 100 cells of paging the whole area from the start, that is about one-fifth.

![Calling the last cell first ends with a single cell eight times out of ten. The other two times, the network waits for an answer and then pages again in 100 cells. The average is 21 cells.](last-cell.svg "A calculation that assumes an 80% chance that the phone is still in its last cell")

In return, the 20% who were not in the last cell are found later. The network pages again only after waiting long enough to be sure that the first page got no answer. To page fewer cells, you have to accept the time it takes to page again when the first try misses. Nobody notices a text that is 1 or 2 seconds late, but someone who has placed a call is waiting with the phone to their ear. In the 2015 measurements mentioned above, three phone companies really did split things this way. They paged only the last cell for texts and app messages, and paged the whole area from the start for 4G calls.[^measure]

The same study also revealed an unexpected price. A page goes out as a radio signal that every phone in the cell can hear. So the network calls with a temporary number instead of the real subscriber number, but on the networks the researchers examined, the temporary number stayed the same for up to three days. That means someone can send several messages, listen for the number that keeps being called, and find out whether that person is nearby. Paging the whole area reveals only that the person is somewhere in it, but paging only the last cell reveals the cell itself, about 2 square kilometers. The fewer places are paged, the more closely an eavesdropper knows the location as well. The 5G standard requires that a phone be given a new temporary number every time it answers a page.[^guti]

The question at the start can be answered this way. The network is not watching your phone all the time. The phone reports only when it has left its area and when the set period has passed, and the network writes down the area. When a call comes in, the network calls in the area it wrote down, timed to the moment the phone wakes, and connects the call to the cell that answers. It does so because searching when needed is cheaper than always knowing exactly. The size of the area, the waking cycle, the reporting period and the order of calling are all answers to the same question: how much should the phone report, and how much should the network search?

[^registers]: Knut Erik Walter, Per Hjalmar Lehne, "The basics of mobile communications", *Telektronikk*, vol. 91, no. 4 (1995), pp. 10-12. In 2G networks the record is split between two places. The register of the home network (HLR) says which exchange is looking after the phone now, and the register of that region (VLR) says which area it is in.
[^amps]: Z. C. Fluhr, P. T. Porter, "Advanced Mobile Phone Service: Control Architecture", *The Bell System Technical Journal*, vol. 58, no. 1 (January 1979), pp. 50 and 51. The 0.8 is an estimate from a sample of mobile telephone users of the time, and half of those calls were expected to go unanswered. The 100,000 users is a figure chosen for this post. The paper says the system would have to handle up to several hundred thousand in the future. In the North American networks that used this design, a function for phones to register their location was added later. This appears in Annex 1 of the International Telecommunication Union's Report ITU-R M.742-4 (1995).
[^monitor]: V. H. MacDonald, "Advanced Mobile Phone Service: The Cellular Concept", same issue, p. 25. The principle of dividing cells to carry more calls is also in this paper.
[^power]: David Nowoswiat, "Managing LTE Core Network Signaling Traffic" (July 30, 2013). It is now on Nokia's website. Alcatel-Lucent was merged into Nokia in 2016. The article was written by an equipment maker to promote its own products, and it does not say how the figures were measured. Actual values vary a great deal with the model and the signal strength.
[^nmt]: International Telecommunication Union, Report ITU-R M.742-4 (1995), Annex 3. It says that the phone registers its own location and that it is paged from every base station in the area where it last registered. I have not seen the first specification, from 1981, so I could not confirm that it worked exactly this way from the start. The English Wikipedia article "Nordic Mobile Telephone" gives the opening date as October 1, 1981.
[^ten]: Miloud Bagaa, Tarik Taleb, Adlen Ksentini, "Efficient Tracking Area Management Framework for 5G Networks" (2016) also counted one report as ten times one page. That is a value the researchers chose, and there is no fixed ratio. E. Martin, R. Bajcsy, "Savings in Location Management Costs Leveraging User Statistics" (2011), citing another study, wrote that one report costs about 17 times as much as paging one entire area. With that ratio, the cheapest area would be larger.
[^telenor]: Walter and Lehne, cited above, p. 12.
[^measure]: Altaf Shaik, Ravishankar Borgaonkar, N. Asokan, Valtteri Niemi, Jean-Pierre Seifert, "Practical Attacks Against Privacy and Availability in 4G/LTE Mobile Communication Systems", arXiv 1510.07563 (2015), pp. 7 and 8. The city is not named. Areas outside the city center were 80 to 100 square kilometers. Paging was tested with a single phone that did not move. How many base stations an area contains differs from network to network. Alcatel-Lucent's 2013 article gives 50 to 100 base stations as an example of a large area.
[^cycle]: 3GPP TS 36.304, section 7.1, and defaultPagingCycle in TS 36.331. The network chooses 32, 64, 128 or 256 slots, and one slot is 0.01 seconds. The calculation in the text is for the case where the standard's formula is configured so that waking slots are spread evenly over the 128. 5G works in a similar way, but the formula is a little different. There are also separate methods that let Internet of Things devices sleep far longer than this.
[^ring]: Denis Foo Kune, John Koelndorfer, Nicholas Hopper, Yongdae Kim, "Location Leaks on the GSM Air Interface", *NDSS* (2012). On a 2G network in the United States, it took an average of 2.96 seconds from placing the call until the page went out over the air, and an average of 8.8 seconds until the phone rang. Calls on today's 4G and 5G networks may be faster.
[^timer]: T3412 and the mobile reachable timer, in the table in section 10.2 of 3GPP TS 24.301. The network can set a different value, and the time is counted again from the beginning after the phone has been used. The subscriber's record stays for a while even after the network stops calling.
[^pingpong]: Ian F. Akyildiz, Joseph S. M. Ho, Yi-Bing Lin, "Movement-Based Location Update and Selective Paging for PCS Networks", *IEEE/ACM Transactions on Networking*, vol. 4, no. 4 (1996). It describes the problem of phones near the boundary of an area moving back and forth between two areas and reporting too often.
[^list]: Tao Deng, Xian Wang, Pingzhi Fan, Keqin Li, "Modeling and Performance Analysis of a Tracking-Area-List-Based Location Management Scheme in LTE Networks", *IEEE Transactions on Vehicular Technology*, vol. 65, no. 8 (2016). The method of putting the new area in the center is also in this paper. The 5G standard, TS 24.501, also limits the list to 16. From 4G on, the area is called a tracking area.
[^share]: Alcatel-Lucent's 2013 article. It does not say which company. The shares change with the size of the area and the habits of the users.
[^guti]: 3GPP TS 33.501, section 6.12.3. The 2015 measurements cited above are results from three 4G networks, and I have not confirmed how often temporary numbers change on today's 4G networks.
