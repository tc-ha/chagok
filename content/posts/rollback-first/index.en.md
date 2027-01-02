---
title: "When there is an incident, why roll back before finding the cause?"
date: 2026-12-31T18:49:24+09:00
summary: "Nobody knows how many minutes it will take to find the cause, but you do know how long a rollback takes. As long as rolling back is safe, you can stop the harm first without knowing the cause. But there are incidents a rollback does not fix, and changes that get worse when rolled back."
photo:
  file: photo.jpg
  alt: "With black smoke covering the sky, a firefighter at the end of a fire ladder shoots a stream of water downward"
  caption: "A firefighter sprays water in front of black smoke, September 2019. When there is a fire, you put it out first and look for why it started afterward"
  by: "Onur Uslu"
  source: "https://www.pexels.com/photo/firefighters-in-a-firefighters-elevator-14533052/"
  license: "Pexels License"
  license_url: "https://www.pexels.com/license/"
  focus: "50% 45%"
sections:
  - Harm piles up
  - Without the cause
  - Less than half sure
  - Other methods
  - Keeping evidence
  - When it doesn't help
  - When it makes it worse
  - Decide in advance
  - After the harm stops
answers:
  - Finding the cause may take the same time either way, but the number of requests that fail meanwhile is different.
  - In Google's analysis, 68% of incidents began with the deployment of a program or configuration.
  - If rolling back is safe, all you lose when your guess is wrong is a few minutes.
  - Turn off a feature, send traffic elsewhere, or accept fewer requests.
  - When you shut a program down, every clue that was in its memory disappears.
  - Backlogged requests and retries keep the rolled-back server tied up.
  - The old program may not be able to read data the new version has written.
  - You need conditions and someone who decides, or time goes to debate.
  - The bad code is still there, and it will ride out again with the next deployment.
marks:
  - Nobody knows how many minutes it will take to find the cause, but you can estimate in advance how long a rollback takes.
  - Even if finding the cause after a rollback takes the same 40 minutes, no requests fail during those 40 minutes.
  - As long as the bad line is somewhere in this change, it comes out with the rollback even if you don't know which line it is.
  - Before rolling back, ask whether it is safe to roll back before you ask how sure you are that this change is the cause.
  - Even without knowing the cause, if you know what is broken and what is fine, you can choose a way to reduce the harm.
  - If you save the memory to a file before shutting down, you can look into the moment of failure even after the service is back.
  - Even if you roll back the change that started the incident, the service does not recover if the incident is sustaining itself.
  - A rollback swaps the program for the old one, but it does not change the data the new version has already written.
  - If you decide in advance which number has to get how much worse before you roll back, a machine can roll back before a person does.
  - To find what to fix, you have to go beyond the human mistake and ask why that mistake reached the users.
terms:
  incident: users becoming unable to use the service properly
  deployment: putting a new program or new configuration on the servers that receive users' requests
  mitigation: an action that leaves the cause as it is and reduces the harm to users
  trigger: what started the incident
  postmortem: a document recording an incident's impact, timeline, causes and what to do so that it does not happen again
---

Since the new version went up a moment ago, errors have been pouring in. It feels as if you would find the cause by looking into the records just a little longer. In a case like this, first roll back to before the new version went up. Google's book on how it runs its services also says that in a major incident you should ignore the instinct to look for the cause first.[^sre]

The reason is time. The harm to users piles up every minute until it is fixed. Nobody knows how many minutes it will take to find the cause, but you can estimate in advance how long a rollback takes. And often a rollback alone fixes things, even when you don't know the cause.

This applies only when rolling back is safe. So before rolling back, ask four things.

1. Can the old version read the data the new version has already written?
2. After the rollback, will the data that built up in the meantime still be there?
3. Will the things changed along with the new version all go back too, with none left out?
4. Will the rollback cause no problem for other services or for security?

If the answer to all four is yes, roll back even without knowing the cause. If even one is no, or you don't know, look for a safer way, such as turning off only the feature with the problem. This post first works out why this order is right. Then it looks in turn at how to keep evidence that a rollback would erase, incidents that a rollback does not fix, the reasons behind the four questions, and what to do once the harm has stopped.

First, some words that will come up often.

- **incident**: users becoming unable to use the service properly
- **deployment**: putting a new program or new configuration on the servers that receive users' requests
- **mitigation**: any action that leaves the cause as it is and reduces the harm to users
- **rollback**: one kind of mitigation, making the servers use the program and configuration from when there was no problem
- **fix and release**: finding the cause and deploying a new version with the fix

## Harm piles up while you look for the cause

Let us compare the two paths with made-up numbers. Since the deployment, 1,000 requests a minute have been failing.

- **Fix and release:** it takes 40 minutes to find the cause, 10 to fix the code and have someone else review it, 10 to build and test it, and 5 to deploy it. That is 65 minutes in all, during which 1,000 × 65 = 65,000 requests fail.
- **Roll back:** it takes 3 minutes to check that rolling back is all right and decide, and 5 to deploy the old version. That is 8 minutes in all, and 1,000 × 8 = 8,000 requests fail.

On either path you have to find the cause. Even if finding the cause after a rollback takes the same 40 minutes, no requests fail during those 40 minutes. The difference comes from the order. If evidence disappears in the rollback, it may take longer than 40 minutes. How to prevent that comes later.

![On the path of fixing and releasing, 65,000 requests fail over 65 minutes. On the path of rolling back, 8,000 fail over 8 minutes, and finding the cause and fixing it continue after the harm has stopped.](cost.svg "Red is the time when users experience failures, green is the time when they don't")

The least reliable number in this calculation is the 40 minutes to find the cause. The 5 minutes for a rollback can be estimated because you have done it before. Finding the cause means solving a problem you are seeing for the first time, so it could take 10 minutes or two hours.

The Cloudflare incident of November 18, 2025 was like that. This company stands in front of a vast number of websites, taking requests on their behalf and passing them on. The errors began at 11:28 UTC, and it was 13:37 when they identified with confidence the configuration file that had caused the incident.[^cf18] It took 2 hours and 9 minutes. The sequence, as it turned out later, was this.

1. They were changing access permissions on database servers a few at a time. On servers whose permissions had changed, each entry appeared twice when a file used to tell bots apart was generated.
2. The size of the file doubled.
3. The program that reads this file was built to accept only up to 200 entries.
4. When it received a file over the limit, the program could not handle the error and stopped.

All that people saw at first was the error at the very end. On top of that, the file was generated anew every 5 minutes. If the query went to a server whose permissions had changed, a bad file came out, and if it went to one not yet changed, a good file came out. As the service kept recovering by itself and breaking again, the team at first suspected a large-scale attack. This is how the time to find the cause gets longer.

Code fixed in a hurry carries one more risk. The old version was running on real users' requests until this deployment. The hastily fixed code came into being only a moment ago. Google engineers wrote that they had many times seen a rushed fix fail to solve the problem or make it worse.[^cre]

## Why a rollback works even without knowing the cause

Say the code changed in this deployment runs to 20,000 lines. Finding the cause means picking out the one bad line among the 20,000. A rollback means taking out all 20,000. As long as the bad line is somewhere in this change, it comes out with the rollback even if you don't know which line it is.

In exchange, all you know after the rollback is that the cause is somewhere in the 20,000 lines. Features that worked well come out along with it. The smaller and more frequent your deployments, the less you lose with a rollback, and the fewer lines there are to look through later.

So even without knowing the cause, there is one thing you have to think through. Is what caused the incident in what was just deployed? That is not always so. Things also break because requests surge, because a disk fills up, or because a certificate expires. Still, there is a reason to suspect the deployment first. When Google sorted what had set incidents off, based on thousands of postmortems written from 2010 to 2017, program deployments were 37% and configuration deployments 31%. Together that is 68%. Hardware was 2%.[^triggers]

![What set incidents off. Program deployments 37%, configuration deployments 31%, changes in user behavior 9%, and the rest together 23%. Hardware is 2% of the total.](triggers.svg "Google's own classification of its incidents. Other companies may differ")

The 68% is a share of all incidents, not the probability that the incident in front of you came from the deployment you just made. You check that in two ways.

- **Time:** did errors start to increase right after the deployment?
- **Splitting:** do errors occur only on servers with the new version, while servers still on the old version are fine?

The second is stronger evidence. Times can coincide by chance. But if two groups receive similar requests at the same time, are alike even in region and in the data they handle, and only one of them fails, the difference in version is the most suspect thing. This comparison is one of the reasons for putting a new version on only a few servers first.

Programs are not the only thing that changes. What changed at Cloudflare was database permissions. The Google Cloud incident of June 12, 2025 is a case that is harder to find. The bad code had already gone in on May 29. Two weeks later, policy data containing blank fields came in, and the code ran for the first time and the program stopped.[^gcp] If you look only at recently deployed programs, you miss a trigger like this. That is why records of changes to programs, configuration, data and permissions have to be in one place, with times.

You can estimate the time a rollback takes because the previous version is still there. Take Kubernetes as an example, which runs containers spread over many servers and keeps the set number of them running. Even when you deploy a new version, Kubernetes does not delete the record used to run the old one (a ReplicaSet). It only lowers the number to run to 0. Unless you set it otherwise, it keeps up to 10 of these records. When you tell it to go back with `kubectl rollout undo`, it raises the number on the old record and lowers it on the new one.[^k8s] There is no step of fixing code or building it again. But all this command takes back is the template that says which program to run with which values. Configuration kept separately, databases and feature switches stay as they are. That is why the third question is needed.

## Rolling back is better even when you are less than half sure

Is it all right to roll back when you are not certain that this deployment is the cause? Say you have answered yes to all four of the questions at the start, and work out what you lose if your guess is wrong. Use the same made-up times as before: 8 minutes to roll back, 65 to fix and release. While one person rolls back, another keeps looking for the cause. The chance that this deployment is the cause is 50%.

1. If you are right, the harm ends in 8 minutes.
2. If you are wrong, the errors are still there after 8 minutes. The search for the cause went on in the meantime, so the harm ends at 65 minutes, as it would have anyway.
3. The average is 0.5 × 8 + 0.5 × 65 = 36.5 minutes. If you only look for the cause without rolling back, it is 65 minutes.

![The average time the harm lasts. Without a rollback it is 65 minutes. With a rollback it is 59.3 minutes when the chance of being the cause is 10%, 36.5 when it is 50%, and 13.7 when it is 90%.](confidence.svg "Calculated as if rolling back is safe and another person keeps looking for the cause in the meantime")

Even with a chance as low as 10%, it is shorter than 65 minutes, because a wrong rollback does not delay the search for the cause.

If you are working alone, there is a threshold. You cannot look for the cause during the 8 minutes of the rollback, so if you are wrong the harm grows to 65 + 8 = 73 minutes. With p as the chance, the average is 8 × p + 73 × (1 - p) = 73 - 65 × p. For this to be shorter than 65 minutes, p has to be greater than 8 ÷ 65, about 12%. The threshold is the time to roll back divided by the time to fix. So the faster the rollback, the less certainty you need to do it.

Some things are left out of this calculation. A rollback takes the new feature away for a while. While servers restart, they can take fewer requests, and the person rolling back cannot do anything else. Roll back when what you lose to errors is greater than this.

So the order of the questions changes. Before rolling back, ask whether it is safe to roll back before you ask how sure you are that this change is the cause. If your guess is wrong you lose a few minutes, but an unsafe rollback makes the harm worse.

A rollback is also a test that narrows down the cause. If the errors disappear afterward, the cause is probably in that change, and if they stay, you look at the next candidate. What to watch out for is believing that the rollback fixed something that recovered by itself. With an incident that recovers and breaks again every few minutes, like the Cloudflare one above, it can easily look that way. Roll back a few servers first and compare their errors with those on the servers left alone, over the same period, and you can tell the two apart. In that case, watch for longer than one full cycle of recovering and breaking. If every server is broken, the time spent watching is harm too, so roll them all back at once.

If you have already found the cause, isn't it faster to fix and release? In the Google Cloud incident, they found the root cause within 10 minutes. Even so, they did not wait for fixed code but first used a switch that turned off only the feature with the problem. It was a switch that had been put into the May 29 code in advance. The switch was ready at about 25 minutes and had spread to every region within 40.[^gcp] A switch takes time to spread as well. What it saves is the time to fix, review, build and test code.

Sometimes fixing and releasing does come first. One case is when a rollback is not safe. The other is when the cause is certain, the fix is small, and a fix that has already been tested can go out as quickly as a rollback.

## With no change to suspect, reduce the harm in other ways

Sometimes there is nothing visible to roll back: nothing was changed but requests suddenly surged, or so much changed that it is hard to choose. These are the mitigations to use then.[^mitigation]

| Method | When it fits | What to check before using it |
|---|---|---|
| Turn off a feature | Only one feature is broken | Does the service run without it? Has the switch been used before? |
| Send traffic elsewhere | Only the servers in one region are broken | Does the receiving region have that much room? |
| Accept fewer requests | There are more requests than can be handled | Which requests should be refused first? |
| Add servers | There are not enough servers | Does the database have room too? |
| Isolate | One request or one server is ruining the rest | What happens to the users on the isolated side? |

Which one to choose depends on the shape of the failure. Graphs show whether only one region is hurting, only one feature, or everything. Even without knowing the cause, if you know what is broken and what is fine, you can choose a way to reduce the harm. If data is being damaged beyond recovery, it may be better to stop the service so that no more is damaged.[^sre]

In Cloudflare's November incident, the harm first eased at 13:05. That was 32 minutes before they identified the configuration file. It happened because they rerouted two services to go through the previous version of the broken program in place of the broken one. The previous version had the same problem, but instead of raising an error, it wrongly gave every request a score of 0 for telling whether it was a bot. It was a mitigation used without knowing the cause.

![Errors begin at 11:28, traffic is rerouted at 13:05 and the harm eases, the configuration file is identified at 13:37, the old file is sent out at 14:30 and the major harm stops, and everything has recovered by 17:06.](timeline.svg "The harm had already begun to ease before the cause was known. Times are in UTC")

Once they had identified the file, they used a rollback. At 14:24 they stopped generating new files, and at 14:30 they sent out an earlier file that had been good. If the generating had been left running, the file they had gone back to could have been overwritten within 5 minutes. They included the job that made the file in the scope of the rollback.

The reason the first row of the table says to ask whether the switch has been used before can be seen in an incident at the same company 17 days later. They used a switch to turn off a test rule that was no longer in use, but the switch had never been used on that kind of rule. A program looking for the result of the rule that had been turned off raised an error, and about 28% of the web requests this company carries were affected. This time they recognized the problem quickly and rolled the change back, and it was over in 25 minutes.[^cf5] A mitigation, too, can go wrong like this on the day you need it if you don't use it in ordinary times.

## Set one server aside before rolling back

A rollback has a price. When a program ends, the operating system takes back its memory. The values of variables, which line of which function each thread was on, and who was holding which lock all disappear together. A lock lets only one thread in at a time. What remains is the logs and graphs written outside the program.

Are logs alone enough? Look at the results of a test with a small order server.[^exp] When this server receives an order or a cancellation, it takes the lock on the stock, then the lock on the ledger, and then changes both. The new version was changed to take the ledger's lock first, but only for cancellations. When an order and a cancellation overlap, this happens. The thread handling the order holds the stock and waits for the ledger, and the thread handling the cancellation holds the ledger and waits for the stock. Neither lets go of what it holds, so both stop forever, and every request that comes after stops too.

1. Less than 2 seconds after the new version was started, 20 requests in a row had failed.
2. The log had 101 lines saying a request had been received and 5 saying one had been finished. You can tell that requests did not finish, but it does not say where they stopped.
3. Before shutting down the stuck server, we used a command called `gcore`. It copies the memory of a running program at that moment into a file without ending the program.[^gcore] On a server using 1GB of memory it took 0.74 seconds.
4. The server was shut down and the old version started. All 74 requests after that succeeded.
5. Then the file was opened in a debugger. One thread was holding the stock's lock and waiting for the ledger at line 22, and the other was holding the ledger's lock and waiting for the stock at line 29.

![The order thread holds the stock's lock and waits for the ledger's lock at line 22. The cancellation thread holds the ledger's lock and waits for the stock's lock at line 29.](lock.svg "What was read from the memory file after the service was back")

Bringing the service back (number 4) came before finding the cause (number 5). If you save the memory to a file before shutting down, you can look into the moment of failure even after the service is back.

If you have several servers, you don't even need to put off the rollback to keep evidence. Take one broken server out of the list that requests are shared among, leave it running, and roll back the rest right away. In Kubernetes, you attach labels to groups of containers (pods), and the part that shares out requests and the part that keeps the count each choose pods by looking at the labels. If you change a label that both look at, the pod drops out of both. So it is not deleted in the rollback, and a new pod fills the empty place.[^quarantine] Nobody is using the server you set aside, so you can pause it for minutes at a time and examine it. Where you cannot set a server aside, as with a rented database, only the records sent outside remain. In such places you have to decide what to record before you deploy.

Gathering evidence must not make the harm worse. In Cloudflare's November incident, a mechanism that added detailed information to each error used a lot of CPU and made responses even slower.[^cf18] If you have no server to spare and copying the memory would take several minutes, give up on the memory file and roll back. Even then, write down the version that was running, the configuration that changed, the time it began, a few failed requests and where the logs are. You can use them later to reproduce the same failure.

A memory file contains the information of the users being served at that moment, just as it was, so you must not leave it just anywhere.

## Some incidents do not recover even after a rollback

What started an incident is called the **trigger**. A rollback removes the trigger. But some incidents stay as they are even when the trigger is gone.

Let us follow one with made-up numbers. The server answers up to 100 requests a second, in the order they came. Users arrive at 60 a second. If no answer comes within 1 second, they give up and ask again, up to two more times.

1. The new version is slow and answers only 20 a second. Requests it cannot answer stand in line.
2. The line grows until everyone waits more than 1 second. Each person asks three times, so incoming requests rise to 60 × 3 = 180 a second.
3. After 10 seconds you roll back. The server can again answer 100 a second.
4. Incoming requests are still 180. The line grows by another 180 - 100 = 80 each second. The server answers in the order requests came, so it spends all its strength answering people who have already given up and left. The people arriving now do not get an answer within 1 second this time either, and they too ask again.

When I ran a computer simulation by these rules, 20 seconds after the rollback not a single person had received an answer in time.[^exp] And this is with exactly the same server as before the deployment and exactly the same number of users. When the backlog was cleared once, it was back to normal in 4 seconds.

![Requests answered in time, per second. When the new version goes up at 10 seconds it falls from 60 to 0, and after the rollback at 20 seconds it is still 0. When the line is cleared at 40 seconds it briefly rises to 100 and then returns to 60.](stuck.svg "It recovered 20 seconds after the rollback, when the backlog was cleared")

Even if you roll back the change that started the incident, the service does not recover if the incident is sustaining itself. This is called a metastable failure. A study published in 2022 found that of 15 major incidents at Amazon Web Services in the previous 10 years, at least 4 were of this kind. To recover from one, you have to break the loop that keeps it going. Of the twenty or so incidents of this kind that the study gathered from several companies, more than half were fixed by shedding incoming requests. In some cases servers were restarted to clear the backlog.[^meta]

Restarting everything at once clogs things up again as well. In the Google Cloud incident, one large region took until about 2 hours and 40 minutes even after the smaller regions had recovered. The programs that had stopped all came back on at once and crowded onto the same database.[^gcp]

Sometimes what was rolled back cannot reach the place that is broken. On July 19, 2024, the security company CrowdStrike sent out a bad configuration file that its security program reads, and rolled it back after 78 minutes. But Windows computers that had stopped in the meantime could not download the corrected file. If one was restarted and stopped again before it got the file, a person had to start it in safe mode and delete the bad file. Microsoft estimated the number of affected computers at 8.5 million.[^crowd]

## Some changes get worse when rolled back

What we just saw were incidents for which a rollback alone is not enough. This time it is changes that must not be rolled back. This is where the reasons for the four questions at the start come from. The order is the same.

**1. When the new version has written data in a new format.** A rollback swaps the program for the old one, but it does not change the data the new version has already written. I tested this with a deployment that changed the way prices are written.[^exp]

```
Old format  "price": 9900
New format  "price": {"amount": 9900,
                      "currency": "KRW"}
```

After 1,000 orders had built up, the new version wrote 30 more. Then I rolled back to the old version and had it add up the total. It read up to the 1,000th, raised an error at the 1,001st and stopped. The old version takes it that a price is always a number. Orders that could be read in the new version cannot be read after the rollback.

The way to prevent this is to split the deployment into two steps. In the first step you send out a version that can read both formats but still writes the old one. Once this version is on every server, in the second step you send out a version that writes the new format. Then whichever step you are at, the version just before it can read all the data written so far. When I ran the same test in this order, the version one step back read all 1,030. You can go back only one step. If you go from the second step all the way back to the original version, it cannot read the new format. To know whether you can really roll back, try going up and then back down on a test server before you deploy.[^amazon]

![If you change it in one go, the old version cannot read the new format. If you split it into two steps, the version in the middle can read both formats, so you can roll back one step at a time.](formats.svg "The orange boxes are the format each version writes, and the blue boxes are the formats it can read")

**2. When a rollback loses the data that has built up.** This happens when you take a database, rather than a program, back to an earlier state. At GitHub in October 2018, while a connection was down for 43 seconds, the database responsible for writing data switched from the east of the United States to the west. The west then took in new data for nearly 40 minutes, while the east held a few seconds' worth of data that had never made it across to the west. Simply going back to the east would have wiped out the west's 40 minutes. GitHub put protecting data ahead of recovering quickly and worked to reconcile the two sides. It took 24 hours and 11 minutes for the service to be whole again.[^github]

**3. When only part of it goes back.** On August 1, 2012, at the American securities firm Knight Capital, new code had been installed on only seven of eight servers. The one left over had code that had gone out of use long before, and the new signal sent with orders happened to be the signal that used to wake up that old code. When orders went out wrong, the company took the new code off the seven servers. But incoming orders still carried the signal, and now the old code woke up on those seven servers as well. Orders wrongly sent over 45 minutes cost it 460 million dollars.[^knight] It rolled back the code but not the signal.

**4. When a rollback breaks something else.** If another service is already using a feature of the new version, that service breaks the moment you roll back. An app installed on users' phones does not go back with the server. If you roll back a change that closed a security hole, the hole opens again. In these cases you have to weigh the harm a rollback would cause against the harm of leaving things as they are.

Picking out and removing a single change that went in long ago also takes care. Changes that came in after it may depend on it. The combination with just that one removed is a new version that has never been run. It is called a rollback, but it has to be reviewed, tested and sent out to a few servers first, exactly like fixed code.

If a rollback is not safe, turn off just the feature with the problem using a switch, or make fixed code and go forward. Gathered into a figure, the order looks like this.

![When an incident occurs, ask whether there is a change to suspect. If not, use another mitigation. If there is, ask whether it is safe to roll back, and if it is, set one server aside and roll back. If it is not safe, turn off the feature or fix and release. If it recovers, look for the cause, and if not, go back to the start and look at something else.](decision.svg "Whichever path you take, another person keeps looking for the cause alongside")

## Decide before deploying whether it can be rolled back

It is too late to think through these conditions for the first time once an incident has happened. So settle four things in advance.

- **For each deployment, whether it can be rolled back:** write down whether this change can be taken back one step and, if not, what to turn off instead.
- **The conditions for rolling back:** If you decide in advance which number has to get how much worse before you roll back, a machine can roll back before a person does. In an article Amazon wrote about its own deployment process, the deployment system watches alarms during a deployment and for some time after it, and rolls back by itself when one goes off. It says that by the time the person on call has been paged and comes in, the rollback is often already under way.[^auto] The machine will sometimes roll back a perfectly good deployment, but if rolling back is safe, all you lose is the time to deploy once more.
- **Who decides:** have one person in command, and let only those assigned touch the servers. Telling users is yet another person's job, done alongside the rollback. If everyone changes this and that with good intentions, you cannot tell what worked, and one person's action may ruin another's.[^command]
- **A day for practice:** the Google engineers who help customers run their services recommend that if you have not rolled back for a few weeks, you do one on purpose.[^cre] It is better to find the snags on a day when nothing is wrong.

If a suggestion to roll back sounds like blaming the person who wrote the code, people start saying let's look just a little longer. That is also why Google makes a point of saying that it treats rollbacks as normal.[^cre]

## After the harm stops, find the cause and write it down

A rollback ends the incident, but the problem remains. Even with the servers back on the old version, the bad line is still there in the repository where the code is kept. When someone deploys another change, that line rides out with it. So take the change out of the repository as well.

Then find the cause with the evidence you kept, and decide what to do so that the same thing does not happen again. The document that records this is a **postmortem**. This is what goes in it.[^pm]

- **Impact:** who could not do what, and for how long. This decides how urgent the follow-up work is
- **Timeline:** when it began, when it was noticed, and what was done that stopped it and when. Seeing where the time went shows where to cut next time. In Cloudflare's November incident, it took 3 minutes to notice, and from there 2 hours and 6 minutes to identify the configuration file
- **Actions that worked:** what was done and which numbers came back. This is how you tell whether it recovered thanks to the action or by itself
- **Trigger and root cause:** what started the incident, and what made it grow into one
- **Lessons:** what went well, what went wrong, and where you were lucky
- **Action items:** for each, the person responsible, the date it is due, and where to see whether it is done

The trigger and the root cause are separated because the places to fix are different. In Cloudflare's November incident, the trigger was the change to database permissions. If you write down only the trigger, the follow-up ends with "let's not make that change". Ask why that change grew into an incident and several places to fix come out. It is better not to force the root cause down to a single one.[^cf-why]

- **Why was the bad file read as it was?** Because the company made the file itself, it was not checked as strictly as input from users. They said they would check it just as strictly from now on.
- **Why did one file stop the whole program?** There was no handling for going over the limit. They said they would go over what happens when an error occurs in each part of the program.
- **Why couldn't it be turned off sooner?** They said they would add more switches that turn off a single feature on every server at once.

A human mistake is not the end of the answer either. At Knight Capital, one engineer left the new code off one server. Stop there and the follow-up becomes "let's be careful", and someday someone will leave one out again. Ask why nobody knew that one had been left out, and the answer is that there was no procedure for a second person to check. To find what to fix, you have to go beyond the human mistake and ask why that mistake reached the users. Where people are blamed, they hide problems for fear of punishment, so you lose even the clues to the next incident.[^blameless]

The question at the start can be answered this way. Harm piles up over time, and you cannot know in advance how long finding the cause will take. So if there is a change to suspect, first ask whether it is safe to roll back. If the old version can read the data the new version wrote, the data that has built up stays, everything changed together goes back, and there is no problem for other services or security, then roll back even without knowing the cause. If your guess is right the harm stops right away, and if it is wrong you lose a few minutes. If it is not safe, turn off the feature, send traffic elsewhere, or fix and release. And if you set one broken server aside before rolling back, you do not lose the clues for finding the cause either.

[^sre]: *Site Reliability Engineering* (2016), written by Google engineers, chapter 12, "Effective Troubleshooting". Its words are "Ignore that instinct!" The same place says to stop the harm first but keep evidence such as logs, and that when data is being damaged it may be better to freeze the system.
[^cf18]: Matthew Prince, "Cloudflare outage on November 18, 2025", Cloudflare blog (November 18, 2025). All times are UTC, and Korean time is 9 hours later. Another reason they suspected an attack was that the company's status page, which is separate from its servers, happened to go down at the same time.
[^cre]: Adrian Hilton, "Reliable releases and rollbacks: CRE life lessons", Google Cloud blog (2017). It says that when they find an error in a new version, or reasonably suspect one, they roll back first and investigate afterward.
[^triggers]: *The Site Reliability Workbook* (2018), Appendix C, "Results of Postmortem Analysis". Only the top eight are listed, and the exact number of documents is not given.
[^gcp]: Google Cloud's incident report "Multiple GCP products are experiencing Service issues". It happened on June 12, 2025, and the detailed report came out on the 13th. The May 29 code was deployed region by region, but there was no data that would make it run, so it went through untested.
[^k8s]: "Deployments" in the Kubernetes documentation. The number to keep is set with `revisionHistoryLimit`. For the order of a rollback I also looked at learnkube's article "How do you rollback deployments in Kubernetes?" The documentation says that only the pod template goes back.
[^mitigation]: Jennifer Mace, "Generic mitigations", O'Reilly (2020). It recommends preparing in advance actions that work for many kinds of incident and using them in ordinary times. The methods in the table are taken from it, and the things to check were put together from it and from the incidents described later.
[^cf5]: Dane Knecht, "Cloudflare outage on December 5, 2025", Cloudflare blog (December 5, 2025). The change was made at 8:47 and everything was back by 9:12. The switch was sent out through a configuration system that spreads to every server within seconds.
[^exp]: Tests written by an AI agent while preparing this post and run on December 31, 2026. They ran in C++ (GCC 13.3) and Python on a four-core Linux virtual machine. Requests were sent to the order server at uneven intervals, 50 a second on average, alternating orders and cancellations. Between taking the two locks it was made to pause for one-thousandth of a second on purpose, so that overlaps were likely. The backlog test is not a real server but a calculation that follows the rules in the text exactly. The time to copy memory depends on the size of the memory and the speed of the disk.
[^gcore]: gcore(1) in the Linux manual. The program is paused while it is being copied. Measured separately with a program using 1GB of memory, the pause was 0.57 seconds.
[^quarantine]: "Isolating Pods from a ReplicaSet" under "ReplicaSet" in the Kubernetes documentation. The part that shares out requests is a Service, and the part that keeps the count is a ReplicaSet. If the two look at different labels, you have to change both.
[^meta]: Lexiang Huang et al., "Metastable Failures in the Wild", *OSDI* (2022). It says that the most common thing keeping such failures going is retried requests. The number of incidents gathered is given as 22 in the abstract and 21 in section 2.
[^crowd]: CrowdStrike, "Preliminary Post Incident Review" and "Tech Alert" (July 2024). The file was sent out at 4:09 UTC and rolled back at 5:27. The guidance was to restart the computer first, to give it a chance to receive the corrected file, and to start it in safe mode if it stopped again. The 8.5 million is in the Microsoft blog's "Helping our customers through the CrowdStrike outage" (July 20, 2024).
[^amazon]: Sandeep Pokkunuri, "Ensuring rollback safety during deployments", Amazon Builders' Library (2019). Both the method of splitting into two steps and the test of going up and back down are in it. Its example is changing data written in XML to JSON. For adding a column to a database too, the Google article above recommends first sending out a version that merely tolerates the new column.
[^github]: Jason Warner, "October 21 post-incident analysis", GitHub blog (October 30, 2018).
[^knight]: US Securities and Exchange Commission, Order No. 34-70694 (October 16, 2013), paragraphs 13, 15, 16, 17 and 27. The new code reused, with a different meaning, a signal that had once turned on the old code.
[^auto]: Clare Liguori, "Automating safe, hands-off deployments", Amazon Builders' Library.
[^command]: *Site Reliability Engineering*, chapter 14, "Managing Incidents". It recommends dividing up command, hands-on action, outside communication and follow-up.
[^pm]: Shortened from the items in Appendix D, "Example Postmortem", of *Site Reliability Engineering*. That example also has separate entries for the summary, how it was resolved and how it was detected. The effect of actions and the due dates are added in this post.
[^cf-why]: The three questions were added in this post, and the things they said they would do are in Cloudflare's article.
[^blameless]: *Site Reliability Engineering*, chapter 15, "Postmortem Culture: Learning from Failure".
