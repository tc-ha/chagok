---
title: "How do an airplane's computers pick the right answer when one of them is wrong?"
date: 2026-12-30
summary: "Letting three computers vote by majority looks like enough. But if one broken computer tells the other two different things, the two good ones split. With three, no rule can prevent this. With four, it can be prevented."
photo:
  file: photo.jpg
  alt: "A stone clock tower seen from below at its corner. The clock on the left face reads about 5:08, and the clock on the right face reads 2 o'clock"
  caption: "The clock tower of St. Anne's Church in Cork, Ireland, April 2018. The time depends on which side you look from, so it is called the \"Four-Faced Liar\""
  by: "Egor Kunovsky"
  source: "https://www.pexels.com/photo/shandon-bells-tower-at-st-anne-s-church-in-cork-ireland-10868960/"
  license: "Pexels License"
  license_url: "https://www.pexels.com/license/"
  focus: "50% 46%"
sections:
  - The trouble with two
  - A majority of three
  - Setting the clocks
  - A two-faced clock
  - Asking each other
  - The fourth computer
  - Real failures
  - The same mistake
answers:
  - When two answers differ you know something has failed, but not which one.
  - There is no separate machine to count the votes. Whoever needs the answer does its own count.
  - Even with an absurd clock among them, picking the middle value keeps you from being led astray.
  - Each of the two good clocks believes it is the one in the middle, and they drift apart little by little.
  - A has no evidence at all that could show who lied.
  - Pass on what you heard, and all three end up holding the same votes.
  - One side reads a weakened signal as 1, the other as 0.
  - A majority vote has power only when each one is wrong in its own way.
marks:
  - One broken computer can split two good ones into different answers.
  - With two computers, you can tell that one has failed but not which one.
  - If three computers each do the calculation and you take the answer given by two or more, the right answer survives even when one is wrong.
  - However absurd a time one of the three shows, the middle value is either a good clock's value or a value between the two good clocks.
  - Picking the middle value works only when the broken clock shows everyone the same time.
  - In two situations that look identical to A, the right answer in one is the wrong answer in the other.
  - To withstand one broken computer, you need four.
  - Even with no intention to lie, one in-between signal is enough to make a computer two-faced.
  - If all three are wrong in the same place in the same way, the majority confidently picks the wrong answer.
terms:
  majority vote: choosing, out of the answers several computers give, the one given by more than half
  Byzantine fault: a failure in which a broken part shows different values to different parts
---

If you are worried that one computer might be wrong, you can have three and take a majority vote. Even if one is wrong, the other two win. In the 1970s, researchers in the United States also started from here when they were designing computers to fly an airplane. But in the course of the design they ran into a strange case. One broken computer can split two good ones into different answers. Neither of the two is broken, and both followed the rules exactly. And yet one believes this answer has the majority, and the other believes that one does.

What comes next is stranger still. It was proved that however you change the rules, three computers cannot prevent this. Add one more and it can be prevented. To see why three will not do and four will, let us try out plausible methods one at a time and knock them down.

## With two, you cannot tell which one is wrong

The computer the researchers set out to build was called SIFT. NASA paid for it. Make an airplane lighter and sleeker to save fuel, and it loses some of its ability to balance by itself. Such an airplane flies safely only if a computer never stops moving the panels on its wings and tail. That means the airplane is in danger if the computer stops or gets something wrong.[^sift]

So the goal was enormous. The chance of failure in one hour had to be no more than one in a billion.[^goal] A billion hours is more than 110,000 years. No single part can be made that robust, so the only way is to gather several computers that do fail and use them as if they were one computer that doesn't.

Start with two. You give them the same calculation, and one says to raise the wing panel by 3 degrees while the other says to lower it by 7. It is certain that one of them is broken. But which? Asking them is no use. A broken computer does not know it is broken and gives its wrong answer with the same confidence. With two computers, you can tell that one has failed but not which one.

A machine on the ground could simply stop when the two disagree. An airplane in the sky cannot stop.

## With three, you win even if one is wrong

Add one more and things change. If two of the three say "raise by 3 degrees" and one says "lower by 7 degrees", you listen to the two. If three computers each do the calculation and you take the answer given by two or more, the right answer survives even when one is wrong. Choosing, out of the answers several computers give, the one given by more than half is a **majority vote**.

![With two computers, "raise by 3 degrees" and "lower by 7 degrees" face each other and there is no way to choose. With three, "raise by 3 degrees" has two votes and wins.](vote.svg "The red box is the broken computer's answer")

Let us work out how much better this is. I will make up a chance of 1 in 10,000 that a computer fails within an hour. For the majority vote to lose, two computers have to fail in the same hour.

1. The chance that two particular computers fail together is 1 in 10,000 times 1 in 10,000, or 1 in 100 million.
2. There are three ways to pair up two of the three. So the chance that any two fail together is 3 in 100 million, about 1 in 33 million.

1 in 10,000 has become 1 in 33 million. Three times the computers made it 3,300 times as reliable. SIFT added one more thing. If a computer keeps losing the vote, the work it was doing is handed to another computer. That way there are three votes again before the next failure comes.

But who counts the votes? If you have one machine that takes in the three answers and picks the majority, then the moment that machine breaks, it is all over. What was built to guard against failure becomes a new weak point. SIFT had no separate machine for counting votes. Each computer that needed an answer read the three computers' answers itself and did its own count. Even if one computer miscounts, only that computer's next answer is wrong, and a wrong answer loses the next vote.

So far it looks airtight. The trouble came from the fact that for these computers to compare answers from the same moment, their clocks have to agree.

## Every clock runs a little differently

A calculation has only one right answer. Good computers give the same answer, so the votes are easy to count. Clocks are not like that. Even two good clocks run a little differently. One gains 1 second a day and another loses. That is not a fault, just how clocks are. So they have to be set to one another from time to time.

Say three clocks read 10:00:00, 10:00:01 and 3:20. No two values are the same, so a majority vote is no use. Nor is the average. The 3:20 gets in and drags even the two good clocks off to the wrong place.

There is a good method. Line the three up from earliest to latest and pick the middle value. Here 10:00:00 is in the middle. If the broken clock had shown 11 at night instead of 3:20, then 10:00:01 would be in the middle. However absurd a time one of the three shows, the middle value is either a good clock's value or a value between the two good clocks. For the broken clock to end up in the middle, it has to come between the two good ones, and then its value is fine to use.

![When the broken clock shows 3:20, the middle is 10:00:00. When it shows 11 at night, the middle is 10:00:01.](median.svg "The middle value is always close to the good clocks")

So this method had been used for a long time. Each clock reads the other clocks and sets itself to the middle of the three values. There is no need to find out which one is broken. Could anything be neater?

This method has a hole in it. Try to find it before reading the next part. Clocks A and B are good and C is broken. What could C do to split A and B?

## When a broken clock shows two faces, the good clocks split

The key is that A and B read C separately. Nothing says that the time C shows A and the time C shows B must be the same.

Say A is a clock that runs a little faster than B. Right now A is at 10:00:01 and B at 10:00:00. Now C does this.

- It shows A the time 10:00:02, 1 second ahead of A. The three values A sees are 0 seconds, 1 second and 2 seconds, and the middle is 1 second, which is A itself.
- It shows B the time 9:59:59, 1 second behind B. The three values B sees are 59 seconds, 0 seconds and 1 second, and the middle is 0 seconds, again B itself.

![The values A sees are 0, 1 and 2 seconds, so A's own 1 second is in the middle. The values B sees are 59, 0 and 1 seconds, so B's own 0 seconds is in the middle.](two-faced.svg "C shows A and B different times")

Both conclude, "I'm in the middle, so there is nothing to fix." They got together to agree, and nobody moves. If C does the same thing next time, A and B keep running at their own speeds. I calculated what happens if the two clocks start out set exactly the same and A gains 1 second by each time they are next set. After five rounds the two good clocks were 5 seconds apart. When C showed them both the same time, however absurd, the difference came back to 0 seconds at every round.

Picking the middle value works only when the broken clock shows everyone the same time. A failure like this, in which a broken part shows different values to different parts, is now called a **Byzantine fault**. The name comes from the fact that the SIFT researchers later published the problem as a story about generals with traitors among them. At first they were Albanian generals, but a colleague pointed out that an Albanian might read it, so they changed it to the name of a country that no longer exists.[^name]

## Three computers cannot solve it even by asking each other

A way to prevent this comes to mind right away. They can ask each other. A asks B, "What time did C tell you?", and if the answer is different from what A heard, then C lied. Is that really so?

To keep the story simple, say C gives a value of either 100 or 200 instead of a time. There are two promises we want to keep.

- **Promise 1:** Good computers must choose the same value as each other.
- **Promise 2:** If C is good, they must choose the value C gave.

Now put yourself in A's place. C told me 100. I asked B, and B says, "C told me 200." Somebody is lying. Who?

- **Situation 1:** B is broken. C told everyone 100, but B passed on something wrong to me. C is good, so by promise 2 I have to choose 100.
- **Situation 2:** C is broken. It told me 100 and told B 200, and B passed on just what it heard.

![In situation 1, B is broken, hears 100 and passes on 200. In situation 2, C is broken and tells A 100 and B 200. In both situations, what A hears is 100 from C and 200 from B.](two-worlds.svg "The red box is the broken one. What A hears is the same in both situations")

What I heard in the two situations is the same down to the last letter. So I have no choice but to act the same way in both. In situation 1 I have to choose 100, so I choose 100 in situation 2 as well.

Now be B in situation 2. B heard 200 from C, and from me it heard "C told me 100." As far as B can see, it could be that C is good and I am broken. In that case, by promise 2, it has to choose 200. For the same reason as me, B has no choice but to choose 200.

So in situation 2, I am good and choose 100, and B is good and chooses 200. Promise 1 is broken. In two situations that look identical to A, the right answer in one is the wrong answer in the other.

Couldn't we just make a better rule for what to do when the things you hear don't match? In this case there are only 16 rules each that A and B could use, so I tried all 256 pairs of them by computer. Not one pair always keeps both promises.[^rules] Asking more times makes no difference. Each time it is asked again, the broken one can go on with a lie that fits what it said before. Robert Shostak, one of the SIFT researchers, proved that no method at all works with three.[^proof]

## The fourth computer becomes a witness

Add one more. C gives a value, and A, B and D listen. Still only one is broken. The method is simple.

1. C tells each of the three a value.
2. A, B and D pass on to one another the value they heard from C.
3. Now each has three values. It chooses the value that appears two or more times. If all three are different, it counts as "no value".

**When C is broken.** C told A 100, B 200 and D 100. The three are good, so they pass on just what they heard. Then all three hold 100, 200 and 100. They count the same votes in the same way, so all three choose 100. Even if C tells each of them something different, 100, 200 and 300, all three end up with "no value". Whatever lie C tells, the three do not split.

**When one of those passing it on is broken.** C is good and told everyone 100, but D tells A 200. A has heard 100 from C, 100 from B and 200 from D. 100 has two votes, so it wins. The same goes for B.

![When C is broken, A, B and D all hold 100, 200 and 100 and choose 100. When D is broken, A and B hold 100, 100 and 200 and choose 100.](four.svg "The red text shows values that came from the broken computer")

With three, A had only C's word and B's word, one against one. The fourth computer becomes a witness and breaks this tie. I set three possible values and put in every lie the broken one could tell, and in none of the 108 cases was a promise broken.

To withstand one broken computer, you need four. To withstand two you need seven, and to withstand three you need ten. You need one more than three times the number of broken ones.[^three] In exchange, there is more talking. For four computers to settle one value, they exchange nine messages, the first three plus six to pass it on.

SIFT used the two methods for different things. Answers to calculations were decided by a majority vote of three. For setting the clocks, four or more got together, passed on the times they had heard from one another so that all had the same table, and then picked the middle value.[^clock]

## Two faces without any intention to lie

A machine that picks whom to tell what sounds far-fetched. Could such a failure exist unless someone built it that way on purpose?

It happens when a part weakens just a little. Computers exchange 0s and 1s over wires. If the voltage is above a certain line it is read as 1, and if not, as 0. But the height of that line is slightly different in each receiving part. If the sending side is worn and the signal comes out in between, one side reads the same signal as 1 and the other as 0. The researchers gave exactly this case in their 1982 paper.[^marginal] Even with no intention to lie, one in-between signal is enough to make a computer two-faced.

![The height of the signal sent is above A's threshold but not above B's. A reads it as 1 and B reads it as 0.](marginal.svg "One signal was sent, but two values were read")

Something similar really happened in 2008. While the space shuttle Discovery was being fueled, four computers doing the same job split 3 to 1. Three seconds later it was 2 to 1 to 1, and in the end all four were saying different things. Not one of the computers was broken. A small part in a device that passed signals to the computers had a crack in it. The crack made the signal shorter, and because the receivers differed in sensitivity, some computers read it and some missed it.[^shuttle] There were four computers, so the number was not too small. But the method the computers used could not handle this kind of failure.

## If all are wrong in the same way, the majority loses too

So can you relax once you have four computers and have them compare what they heard? There was a hidden condition in the earlier calculation. To find the chance that two fail together, we multiplied 1 in 10,000 twice. You may multiply like that only when one computer's failure has nothing to do with another's.

What if all four run the same program, and that program has a mistake in it? All four give the same wrong answer at the same moment. The vote is 4 to 0. If all three are wrong in the same place in the same way, the majority confidently picks the wrong answer.

So the people who built the Boeing 777 airliner made its computers different on purpose. They used three flight control computers, and inside each one they put three computing units. Those three used CPUs from different companies: AMD, Motorola and Intel. The compilers, which turn a program into instructions for the CPU, were also different for the three.[^b777] The hope was that even if one company's CPU or compiler had a hidden mistake, the other two would not go wrong in the same place.

What if you make the people different too? In an experiment published in 1986, 27 programs were written separately at two universities. The specification was the same, and every author was different. When these programs were given 1 million problems to solve, the cases where several were wrong on the same problem were far more frequent than they would be if the mistakes were unrelated.[^knight] People make mistakes in similar places even when they work apart. That is probably because the hard parts are hard for everyone.

The question at the start can be answered this way. An airplane's computers give the same calculation to several machines and follow the majority. When the good ones always give the same answer, as with a calculation, three are enough. When the broken one may tell different things to different computers, everyone has to be made to hold the same votes before counting, and that takes four. And all of this works only when the computers are wrong in different ways. That is why making them unlike one another matters as much as having several.

[^sift]: J. H. Wensley, L. Lamport, J. Goldberg, M. W. Green, K. N. Levitt, P. M. Melliar-Smith, R. E. Shostak, C. B. Weinstock, "SIFT: Design and Analysis of a Fault-Tolerant Computer for Aircraft Control", *Proceedings of the IEEE*, vol. 66, no. 10 (1978). Counting votes separately, handing work to another computer and the clocks are all in this paper. When it was published, a test computer was being built.
[^goal]: NASA report "Design Study of Software-Implemented Fault-Tolerance (SIFT) Computer", NASA CR-3011 (1982). It says that tasks essential to flight must have a failure rate of no more than one in a billion per hour.
[^name]: The entry for "The Byzantine Generals Problem" in Leslie Lamport's "My Writings". The paper is Leslie Lamport, Robert Shostak, Marshall Pease, "The Byzantine Generals Problem", *ACM Transactions on Programming Languages and Systems*, vol. 4, no. 3 (1982). The person who pointed out that an Albanian might read it was Jack Goldberg.
[^rules]: What is heard is one of four cases, pairing the two values C can give with the two values the other can pass on. In each case the rule chooses 100 or 200, so there are 16 rules, 2 multiplied four times. This tested the case of asking each other only once. That it fails however many times they ask follows not from this test but from the proof in the next note.
[^proof]: M. Pease, R. Shostak, L. Lamport, "Reaching Agreement in the Presence of Faults", *Journal of the ACM*, vol. 27, no. 2 (1980). Lamport's piece above says that Shostak found both the solution with four and the proof that three will not do. According to the 1982 paper, three are enough if messages can carry signatures that cannot be forged. If a 100 and a 200 both turn up with C's signature, that is evidence that C lied.
[^three]: The 1980 and 1982 papers above. When two or more can fail, passing on what was heard has to be repeated several times.
[^clock]: The part of the SIFT paper on setting the clocks. In practice, values far away from the other times are thrown out first, and then the middle value is chosen.
[^marginal]: The "Reliable Systems" part of the 1982 paper.
[^shuttle]: The STS-124 entry in the "Test Stories" document on DASHlink, NASA's site for sharing material. It happened on May 13, 2008. The cracked part was a diode. The shuttle on mission STS-124 was Discovery.
[^b777]: Cary Benjamin Feldstein, "Development of a Fault Tolerant Flight Control System", master's thesis, University of Victoria (2004), section 2.2.5. It cites a 2001 presentation by Y. C. Yeh, who worked at Boeing. I have not read Yeh's text myself. According to this thesis, the three computers also compare one another's results in order to detect Byzantine faults.
[^knight]: John C. Knight, Nancy G. Leveson, "An Experimental Evaluation of the Assumption of Independence in Multiversion Programming", *IEEE Transactions on Software Engineering*, vol. 12, no. 1 (1986). That the hard parts are hard for everyone is this post's guess. The authors wrote that the mistakes are related to one another and do not occur just anywhere.
