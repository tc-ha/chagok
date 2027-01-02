---
title: "Why did Twitter copy a single tweet tens of millions of times?"
date: 2026-12-31T17:24:44+09:00
summary: "People read far more often than they write. So every time a tweet was posted, Twitter put its number into each follower's list in advance."
photo:
  file: photo.jpg
  alt: "A wall filled with rusty white mailboxes, with a folded newspaper stuck in almost every slot"
  caption: "A newspaper in every mailbox, January 2018. Twitter, too, put each new tweet into every single follower's list in advance"
  by: "Jan van der Wolf"
  source: "https://www.pexels.com/photo/a-wall-of-mailboxes-with-newsletters-inside-19107334/"
  license: "Pexels License"
  license_url: "https://www.pexels.com/license/"
  focus: "50% 50%"
sections:
  - Gather on opening
  - Far more reading
  - Put in ahead of time
  - Less work overall
  - 31 million
  - Merge when reading
  - The change in 2023
answers:
  - To show 20 tweets, it had to check everyone the person followed.
  - Even with only a few new tweets, everything had to be gathered again from the start.
  - The text stays in one place, and only a 20-byte entry holding the number goes in for each person.
  - If each person follows 100 others, the work drops to one forty-sixth.
  - Work worth 410,000 ordinary tweets arrives all at once, and replies show up before the tweet they answer.
  - Reading a few more lists does away with tens of millions of copies.
  - On a screen that is scored the moment it is opened, a list made in advance is less useful.
marks:
  - Twitter copied a single tweet tens of millions of times in order to do the work of reading ahead of time, when the tweet was written.
  - You cannot know who wrote the 20 most recent tweets until you look.
  - If you gather from scratch every time the timeline is opened, you throw away the answer you found a moment ago and do almost the same work again.
  - When a tweet is posted, its number is put into the timeline list of every single follower.
  - Putting it in ahead of time costs one operation each time the other person writes a tweet, and gathering on opening costs one each time I open my timeline.
  - The more followers there are, the wider the gap between the first and the last person to receive the same tweet.
  - Tweets by people with a very large number of followers are not copied. At the moment someone opens their timeline, the list of tweets that person wrote is read separately and merged in.
  - Preparing an answer in advance is most useful when it is settled what will be asked.
terms:
  timeline: the screen that shows tweets by the people I follow, newest first
  index: a table that keeps tweet numbers grouped by author, for quickly finding who wrote which tweets
  fan-out: putting the number of a newly posted tweet into the timeline lists of all its author's followers
---

Twitter copied a single tweet tens of millions of times in order to do the work of reading ahead of time, when the tweet was written. People read far more often than they write. If work that used to be repeated at every reading is done just once at writing, the total work goes down.

Twitter prepared, for each person, a list of the tweets to show them. When someone posted a tweet, it was put into all the lists, one for each follower. With 31 million followers, that means up to 31 million times. What went in, though, was not the text of the tweet but its number. The text was stored in only one place.

This post looks in turn at what Twitter did at first, why that method did not hold up, and what price came with copying. The company is now called X, but most of this happened when it was Twitter, so I call it Twitter.

## At first, the timeline was gathered anew every time it was opened

When you open Twitter, you see tweets by the people you follow, newest first. This screen is called the **timeline**. At first, every time someone opened their timeline, Twitter had the database do the following.[^kallen]

1. Find everyone I follow.
2. Find the tweets those people wrote.
3. Put the tweets in order, newest first, and keep only the first 20.

There are only 20 tweets to show, but the work is far more than that. You cannot know who wrote the 20 most recent tweets until you look. All 20 may be by one person, or twenty people may have written one each. So if I follow 200 people, it first takes out the most recent tweet by each of the 200 and picks the newest among them. In the place of the one it picked, it puts the next tweet by the same person and picks again. It goes on like this until it has 20. The next tweet by the same person is written right beside the one just read, so reading it is quick. What takes time is visiting, once each, the places where the 200 people's tweets are written.

![When I open my timeline, all the tweets written by Minsu, Jiwoo and Hana, whom I follow, are read, mixed together newest first, and shown from the front.](pull.svg "What it looks like when I follow three people. The numbers are tweet numbers, and a larger number is more recent")

If finding one person's place is fast, doing it 200 times is bearable. The database keeps a separate table with tweet numbers grouped by author and looks there. This table is called an **index**. When the whole index is in memory, lookups are quick.

The index needs one row per tweet, so it grows as tweets pile up. In 2010 Twitter had accumulated 30 billion tweets.[^stats] If the index does not fit in memory, the part that overflows has to be read from disk. The hard disks common in servers of the time read data by moving an arm over a spinning platter, and even fast ones took about 6 milliseconds on average to find one place.[^hdd] If all 200 people's places were found on disk one after another, that would be 200 × 6 = 1,200 milliseconds, or 1.2 seconds.

In 2010 the Twitter engineer Nick Kallen wrote that this method is insanely slow if you follow many people or the index does not fit in memory.[^kallen] Twitter appears to have already changed its method around 2008.[^change]

## There was more than 60 times as much reading as writing

A bigger problem than each one being slow was how many there were. According to a 2012 talk, 400 million tweets a day were posted on Twitter. A day is 86,400 seconds, so that is about 4,600 a second. Requests to read a timeline came 300,000 times a second.[^talk] Reading was 300,000 ÷ 4,600 = about 65 times writing.

In reading, almost the same question is asked over and over. Say someone who looked at their timeline 10 minutes ago opens it again. If three new tweets have come in since then, the rest is the same as before. Even so, the database starts over from finding everyone they follow. If you gather from scratch every time the timeline is opened, you throw away the answer you found a moment ago and do almost the same work again.

Then it seems you could store the answer once you have it and use it again. The trouble is that a stored answer goes stale. The moment someone I follow posts a new tweet, my stored timeline is missing one.

But someone knows exactly when that moment is: Twitter, which receives the tweet. If, when a new tweet comes in, it is put into the stored timelines of everyone who follows its author, no answer goes stale because of a new tweet. This is the method Twitter chose.

## The tweet's number was put into followers' lists in advance

For each person, Twitter made a list with the numbers of the tweets to show on their timeline, in order, and kept it in memory. In this post I call it the timeline list. When a tweet is posted, its number is put into the timeline list of every single follower. This is called **fan-out**, meaning that one tweet spreads out in many directions like the ribs of a fan.

Writing a tweet goes like this.[^talk]

1. Twitter takes the tweet, puts it in a queue, and right away tells the author it has been posted.
2. A program running in the background takes the tweet out and finds all the author's followers.
3. For each follower, it finds out which server holds that person's timeline list and puts the number in.

With 20,000 followers, step 3 is done 20,000 times. The author already got a reply in step 1, so they do not wait for this to finish.

Reading leaves almost nothing to do. Read the numbers from my timeline list, fetch the text with those numbers, and fill the screen. However many people I follow, there is one list to read.

![At the top, tweet number 57 is posted. Its text goes into the store in one place, and the number 57 goes to the front of the timeline lists of the followers Seoyeon, Doyun and Yeeun, once each. At the bottom, when Doyun opens the timeline, only Doyun's own timeline list is read.](fanout.svg "The text is stored once, and only the number is copied as many times as there are followers")

The sizes show why the number was copied and not the text. One entry in the list is only 20 bytes, even with the author's number and a short set of flags added to the tweet's number.[^entry] The text would be about 300 bytes, so it would take 300 ÷ 20 = 15 times as much.

![One entry in the list is 20 bytes: 8 for the tweet number, 8 for the author's number and 4 for the flags. The text is about 300 bytes, 15 times as long.](entry.svg "The lengths of the bars are in proportion to the number of bytes")

Each list held up to 800 recent entries. Only 20 tweets are shown at a time, but older ones have to appear as you scroll down. It was not made any longer because memory was limited. Work it out as if the lists of all 150 million people who had logged in within a month were full.

- **Numbers only:** 20 × 800 × 150 million = 2.4 terabytes
- **With the text:** 300 × 800 × 150 million = 36 terabytes[^replica]

For people who had not logged in for 30 days, no list was kept, and no number was put in when a tweet was posted. When such a person came back, a new list was made the original way, by gathering the tweets of the people they follow.[^talk] The original method had not disappeared. It had become the method used only when there was no list.

## Copying was less work

Copying greatly increases the work of writing. Even so, the total work goes down. Look at a single follow on its own and you can see why. Say I follow someone called Jiwoo. Putting it in ahead of time costs one operation each time the other person writes a tweet, and gathering on opening costs one each time I open my timeline. So all you have to compare is how many times Jiwoo writes a tweet and how many times I open my timeline. For most people, opening happens far more often.[^yahoo]

Now put in the numbers for Twitter as a whole. In the 2012 talk, numbers were put into lists 30 billion times a day. With 400 million tweets a day, each tweet was copied 30 billion ÷ 400 million = 75 times on average. Divided into seconds, that is about 350,000 times a second. Here, going to one list and reading or changing the front of it counts as one operation. Fetching the text at the end is left out, since it is the same in either method.

- **Putting in ahead of time:** 350,000 operations to put numbers in plus 300,000 to read timeline lists makes 650,000 a second.
- **Gathering on opening:** each time a timeline is opened, as many visits are made as there are people followed. If each person follows 100 others on average, that is 300,000 × 100 = 30 million a second.

30 million ÷ 650,000 is about 46. The 100 is made up for the explanation, but even if you lower it to ten, it is 3 million a second, so the result does not change.

![Operations per second. If each person follows 100 others on average, gathering on opening takes 30 million, and putting in ahead of time takes 650,000, adding 350,000 to put in and 300,000 to read.](count.svg "Calculated as if each person follows 100 others on average")

This is a rough comparison that only counts operations, but the gap widens if you include the time they take. When putting in ahead of time, changing and reading lists is all done in memory, while the original method sometimes has to go to disk, as we saw.[^copies]

## With 31 million followers, it sometimes took 5 minutes

The average of 75 copies per tweet hides some very large values. Around 2012 the singer Lady Gaga had 31 million followers.[^talk] If Lady Gaga posts one tweet, up to 31 million copies have to be made. 31 million ÷ 75 = about 410,000, so work worth 410,000 ordinary tweets arrives in an instant.

All of Twitter normally puts in 350,000 numbers a second. So putting in this one tweet equals what the whole of Twitter does in 31 million ÷ 350,000 = about 89 seconds. Meanwhile, other people's tweets keep coming in and stand in the same queue. Twitter's goal was to deliver a tweet within 5 seconds, but Lady Gaga's tweets could take up to 5 minutes to reach the last follower.[^talk]

The more followers there are, the wider the gap between the first and the last person to receive the same tweet. This led to something strange. Say Minsu and Jiwoo both follow Lady Gaga, and Jiwoo also follows Minsu.

1. Lady Gaga posts a tweet. It gets into Minsu's list 10 seconds later and into Jiwoo's list 4 minutes later.
2. Minsu replies after 1 minute. Minsu does not have many followers, so the reply spreads quickly.
3. Jiwoo sees Minsu's reply first, and Lady Gaga's tweet only about 3 minutes later.

![The horizontal axis is time. Lady Gaga's tweet is posted at 0 minutes and reaches Minsu after 10 seconds and Jiwoo after 4 minutes. The reply Minsu posts at 1 minute reaches Jiwoo right away, so for about 3 minutes Jiwoo sees only the reply.](order.svg "The times are made up for the explanation")

Since tweets could arrive in the wrong order like this, Twitter sorted the list again by tweet number before showing it.[^talk] That still does not solve this problem. Sorting only corrects the order of tweets that have already arrived. It cannot slot in a tweet that has not come yet.

## Only famous people's tweets were merged in at reading

So Twitter decided to mix the two methods. This uses one more kind of list: the list of only the tweets one person wrote, which you see when you open their profile. Let us call it the author list. It is this list that the original method went around reading for 200 people. A timeline list holds tweets by the many people I follow, and an author list holds tweets by just one person.

Tweets by people with a very large number of followers are not copied. At the moment someone opens their timeline, the list of tweets that person wrote is read separately and merged in. Everyone else's tweets are put in ahead of time, as before.[^when]

![My timeline list already holds the numbers of tweets by ordinary people. At the moment I open my timeline, Lady Gaga's author list is read separately and the two lists are merged by number.](merge.svg "Lady Gaga's tweet number 58 is not copied to anyone. It is slotted in at reading")

The reading side gets a little more work. For example, if 3 of the 100 people I follow are famous, it reads my one timeline list plus three author lists, one for each famous person, four in all. That is far fewer than when it read all 100 separately. On the writing side, the up to 31 million copies are gone, and all that is left is putting the tweet into Lady Gaga's author list once. Every follower reads that one list, so it also almost never happens that one person sees the tweet after 10 seconds and another after 4 minutes.

But by the count we did earlier, this choice looks odd. Lady Gaga's fans, too, must open their timelines far more often than Lady Gaga tweets, so if you only count operations, putting in ahead of time should be cheaper. There are two things that counting misses.[^why]

- **The work comes all at once:** The same 31 million operations are fine when spread over a whole day. When they come all at once, the queue grows, and even other people's tweets behind them are delayed.
- **Everyone reads the same list:** Lady Gaga's author list is read, identically, by a vast number of people. So if it is read from disk once and kept in memory, those who come later share it without going to disk. If the list of someone with few followers is kept in memory, hardly anyone comes looking for it again.

There is a price as well. Reading now follows two paths, and someone has to decide who counts as famous. I could not find how many followers Twitter used as the cutoff.

## In 2023, the service that put tweets in ahead of time was turned off

The timeline we have looked at so far is a screen that shows tweets by the people you follow, newest first. Twitter in 2023 had another screen as well: a recommendation screen, which scores each tweet by how much I am likely to enjoy it and shows the highest-scoring ones first. About half the tweets on this screen are by people I follow, and it was the fan-out service that had been gathering those candidates ahead of time. That year Twitter said it had stopped using this service some time earlier.[^fanout2023] The statement was about the recommendation screen, so whether the newest-first screen changed too is unknown.

In the code for the recommendation screen that X now makes public, candidates are once again gathered at reading. When someone opens the screen, it goes through the people they follow one by one and gathers their recent tweets.[^thunder] This resembles the original method, with a difference. At first, it had to search the index of all accumulated tweets, which meant going to disk. Now only recent tweets are kept in memory, grouped by author, and only up to a fixed number is taken from each person. With the slow disk out of the way, gathering at reading has become much lighter.

I found no explanation from Twitter itself of why it changed. But it is clear that on a recommendation screen there is less to gain from gathering in advance. On the newest-first timeline, once you read the list, you had the answer. On the recommendation screen, the list is only a set of candidates. Reactions to tweets keep coming in, so scores have to be given at the moment of opening, and the choosing has to be done then too. Candidates can be gathered in advance, but that still does not remove most of the work at reading.

Preparing an answer in advance is most useful when it is settled what will be asked. Whenever you opened it, the newest-first timeline asked the same question: "the recent tweets by the people I follow". The recommendation screen asks, "What should we show this person right now?", so the answer has to be worked out anew each time it is opened.

The question at the start can be answered this way. Twitter copied tweet numbers tens of millions of times because correcting the answer whenever a tweet was posted was cheaper than answering the same question 300,000 times a second. This sum works out when there is far more reading than writing, when not too many people are to receive a single tweet, and when the question is always the same. When too many people were to receive a tweet, Twitter took famous people's tweets out and handled them separately, and on the screen where the question had changed, it stopped putting tweets in ahead of time.

[^kallen]: Nick Kallen, "Big Data in Real-Time at Twitter", slides, QCon San Francisco (November 5, 2010), pp. 23 and 25. The three steps in the text spell out a single SQL statement shown in these slides.
[^stats]: Kallen's slides above, p. 44.
[^hdd]: About 4 milliseconds to move the arm plus 2 milliseconds for a platter spinning 15,000 times a minute to make half a turn. These are figures for server drives around 2010 from the English Wikipedia article "Hard disk drive performance characteristics". I could not confirm which disks Twitter used.
[^change]: Page 26 of Kallen's slides above records that in October 2008 one tweet was delivered 175 times on average, so it appears that tweets were already being put in ahead of time by then. I could not confirm exactly when the change was made.
[^talk]: Raffi Krikorian, "Timelines at Scale", QCon San Francisco (2012). I have not seen the video of the talk. The figures come from High Scalability's summary of July 8, 2013, "The Architecture Twitter Uses to Deal with 150M Active Users, 300K QPS, a 22 MB/S Firehose, and Send Tweets in Under 5 Seconds". In one place the summary reads as if the 300,000 a second includes searches, and in another it gives write requests as 6,000 a second. With 6,000, reading is 50 times writing. The reads probably also include requests in which the app itself checks for new tweets. The summary does not say how the list is corrected when someone starts or stops following.
[^entry]: 8 bytes for the tweet number, 8 bytes for the author's number, and 4 bytes of flags showing things such as whether it is a reply or a retweet. This is in the VMware Tanzu blog's "Case Study: Staple Yourself to a Tweet to Understand 30 Billion Redis Updates Per Day" (August 7, 2013). That the text is about 300 bytes is on p. 44 of Kallen's slides above.
[^yahoo]: Adam Silberstein, Jeff Terrace, Brian F. Cooper, Raghu Ramakrishnan, "Feeding Frenzy: Selectively Materializing Users' Event Feeds", *SIGMOD* (2010). It says that if you compare the two counts for each follow and choose the cheaper side, the total cost is also the lowest. In a real comparison, the difference between the cost of one insertion and the cost of one read is included as well.
[^replica]: The same list was kept on three servers in case a server failed and its memory was lost, so in practice both values are three times as large.
[^copies]: There are three copies of each list, so if insertions are counted three times, it is 350,000 × 3 + 300,000 = 1.35 million, and putting in ahead of time is still less work even if people follow only five others on average. Page 44 of Kallen's 2010 slides gives 80,000 timeline reads a second and 2.1 million insertions a second at the busiest time, which is very different from the 2012 figures. Even with these numbers there are about 26 insertions per read, so if people follow 100 others, putting in ahead of time is less work.
[^when]: The High Scalability summary above. Accounts such as the singer Taylor Swift's are given as examples. One and the same paragraph says both that they are working on a way and that famous accounts are already left out, so it is not clear how far this was in use at the time of the talk. The VMware Tanzu post of August 2013 above still says that a single tweet by the singer Katy Perry is inserted 39 million times.
[^why]: These two points are this post's own interpretation based on the numbers above. The summary says only that the queue backs up whenever a famous person's tweet is posted, and that they balance the work of reading against the work of writing.
[^fanout2023]: Twitter Engineering, "Twitter's Recommendation Algorithm" (2023). It describes the service that was turned off as 12 years old, which means it was built around 2011 and appears to be a different program from the one used around 2008. The article no longer opens at its original address, so I read a copy stored in a search tool. It does not say how the newest-first screen was made at the time.
[^thunder]: The README, `thunder/posts/post_store.rs` and `thunder/config.rs` in the GitHub repository `xai-org/x-algorithm` (checked in December 2026). The repository describes itself as the code for the recommendation screen. The limits set there are, for each person, 50 tweets that are not replies and 30 replies, and it looks at up to 10,000 followed people.
