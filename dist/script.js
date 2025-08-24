class GamblingGame {
    constructor() {
        this.playerName = '';
        this.playerGender = '';
        this.money = 1000;
        this.phase = 'intro';
        this.winProbability = 0.80;
        this.wagerLossStreak = 0;
        this.worriedMomEventCount = 0;
        this.spinCost = 10; // NEW: Dynamic spin cost
        
        // Character portrait URLs
        this.characterPortraits = {
            butler: {
                respectful: 'https://i.postimg.cc/ZRVzwSNk/Butler-Normal.png',
                sarcastic: 'https://i.postimg.cc/KcpyLmFB/Butler-Smug.png',
                devilish: 'https://i.postimg.cc/XqqShzKr/Butler-Smirk.png'
            },
            mom: {
                happy: 'https://i.postimg.cc/Yqb6xy05/Mom-Happy.png',
                worried: 'https://i.postimg.cc/GmtkgJsH/Mom-Normal.png',
                disappointed: 'https://i.postimg.cc/jS1ypwzv/Mom-Sad.png'
            },
            sarah: {
                happy: 'https://i.postimg.cc/ncCz6d0b/Sarah-Happy.png',
                demanding: 'https://i.postimg.cc/R0zZJv94/Sarah-Normal.png',
                angry: 'https://i.postimg.cc/L6wXRzbq/Sarah-Jelaous.png'
            },
            emma: {
                happy: 'https://i.postimg.cc/P5WYJS4p/Emma-Temptation-Red.png', 
                demanding: 'https://i.postimg.cc/020MYbTr/Emma-Demanding.png', 
                angry: 'https://i.postimg.cc/gcR60M4V/Emma-Angry.png' 
            },
            lisa: {
                happy: 'https://i.postimg.cc/fLC2JnpL/Ilsa-Normal.png', 
                demanding: 'https://i.postimg.cc/8c3b61H1/Ilsa-Demanding.png', 
                angry: 'https://i.postimg.cc/2y3wyqnc/Ilsa-Angry.png' 
            },
            jenny: {
                happy: 'https://i.postimg.cc/76GKxs0G/Jennie-Normal.png', 
                demanding: 'https://i.postimg.cc/43F8Rk7R/Jennie-Demanding.png', 
                angry: 'https://i.postimg.cc/BvvhzQvC/Jennie-Angry.png' 
            }
        };

        this.relationships = {
            mom: { happiness: 80, trust: 100, hasJewelry: false, giftsReceived: 0 },
            girlfriend: { name: 'Sarah', happiness: 70, trust: 100, hasLeft: false, giftsReceived: 0, friends: ['Emma', 'Lisa', 'Jenny'] },
            newGirlfriend: null,
            friends: { respect: 80, emma: {}, lisa: {}, jenny: {} },
            currentGirlfriendCycle: 0,
            rejectedFriends: 0
        };
        this.possessions = { house: true, car: true, momsJewelry: true, dignity: 100, reputation: 100, soul: 100 };
        this.wageredItems = { car: false, house: false, momsJewelry: false, dignity: false, momsLove: false, trust: false, respect: false, soul: false };
        this.storyFlags = { showingStoryMessage: false, pendingCallback: null, motherStageTriggered: false, sarahIntroduced: false, friendsIntroduced: false, emmaFlirtTriggered: false, sarahLeft: false, firstWinTriggered: false, infiniteLoopStarted: false, wageringUnlocked: false, wageringPhase: 'none', firstWagerMade: false };
        this.spinCount = 0;
        this.spinsSinceNewGFGift = 0; 
        this.totalLosses = 0;
        this.totalWins = 0;
        this.butlerTone = 'respectful';
        this.gameContent = document.getElementById('game-content');
        this.isSpinning = false;
        this.actionMessage = '';
        this.iconMap = ['🍒', '7️⃣', '🔴', '🔔', '🟣', '🟠', '🍋', '💎', '🍌'];
        this.iconNames = ['Cherry', 'Seven', 'BAR', 'Bell', 'Plum', 'Orange', 'Lemon', 'Diamond', 'Banana'];
        this.numIcons = 9;
        this.reelIndexes = [0, 0, 0];
        
        this.startGame();
    }

    startGame() {
        this.showIntro();
    }

    showIntro() {
        const butlerImageSrc = this.characterPortraits.butler.respectful;
        this.gameContent.innerHTML = `
            <div class="butler-dialogue">
                 <img class="butler-portrait" src="${butlerImageSrc}" alt="The Butler">
                 <div class="butler-text">
                    "Ah, welcome, esteemed guest. I am your humble servant, here to ensure your entertainment reaches the most exquisite heights of pleasure. Please, do share your name."
                </div>
            </div>
            <div class="input-container">
                <input type="text" id="player-name" placeholder="Enter your name" maxlength="20">
                <select id="player-gender">
                    <option value="">Select pronouns</option>
                    <option value="he/him">He/Him</option>
                    <option value="she/her">She/Her</option>
                    <option value="they/them">They/Them</option>
                </select>
                <button class="choice-btn" onclick="game.setPlayerInfo()">Begin the Game</button>
            </div>
        `;
    }

    setPlayerInfo() {
        const name = document.getElementById('player-name').value.trim();
        const gender = document.getElementById('player-gender').value;
        if (!name || !gender) { alert('Please enter your name and select your pronouns.'); return; }
        this.playerName = name;
        this.playerGender = gender;
        this.phase = 'gambling';
        this.showGamblingInterface();
    }

    updateButlerTone() {
        if (this.storyFlags.wageringUnlocked) { this.butlerTone = 'devilish'; } 
        else if (this.totalLosses > 100) { this.butlerTone = 'sarcastic'; } 
        else { this.butlerTone = 'respectful'; }
    }

    showGamblingInterface() {
        this.updateButlerTone();
        this.checkWageringUnlock();

        const butlerImageSrc = this.characterPortraits.butler[this.butlerTone];
        const content = `
            <div class="butler-dialogue" id="butler-message">
                <img class="butler-portrait" src="${butlerImageSrc}" alt="The Butler">
                <div class="butler-text">${this.getButlerMessage()}</div>
            </div>
            <div class="game-core-layout">
                ${this.getPossessionsStatus()}
                <div class="slots-container">
                    <div class="slots" id="slot-machine">
                        <div class="reel"><div class="symbol-display">${this.iconMap[this.reelIndexes[0]]}</div></div>
                        <div class="reel"><div class="symbol-display">${this.iconMap[this.reelIndexes[1]]}</div></div>
                        <div class="reel"><div class="symbol-display">${this.iconMap[this.reelIndexes[2]]}</div></div>
                    </div>
                    <div class="slot-lever-area" onclick="game.spin()">
                        <div class="slot-lever">
                            <div class="lever-handle"><div class="lever-ball"></div></div>
                        </div>
                        <div class="arrow-indicator">▲</div>
                    </div>
                </div>
                ${this.getRelationshipsStatus()}
            </div>
            <div class="game-stats">
                <div class="stat-box"><h3>💰 Money</h3><p>$${this.money}</p></div>
                <div class="stat-box"><h3>🎰 Spins ($${this.spinCost}/spin)</h3><p>${this.spinCount}</p></div>
                <div class="stat-box"><h3>📉 Total Losses</h3><p>$${this.totalLosses}</p></div>
                ${this.storyFlags.wageringUnlocked ? `<div class="stat-box"><h3>💸 Wagered Items</h3><p>${this.getCurrentWagers()}</p></div>` : ''}
            </div>
            ${this.storyFlags.wageringUnlocked ? `<div class="choices"><button class="choice-btn" onclick="game.showWagerOptionsScreen()">💸 Wager Assets</button></div>` : ''}
            ${this.getSocialActions()}
        `;
        this.gameContent.innerHTML = content;
        this.actionMessage = '';
    }

    spin() {
        if (this.isSpinning) return;
        // UPDATE: Check against dynamic spinCost
        if (this.money < this.spinCost) { 
            if(this.storyFlags.wageringUnlocked) {
                this.showWagerOptionsScreen();
            } else {
                alert(`You need at least $${this.spinCost} to play!`);
            }
            return;
        }

        this.isSpinning = true;
        // UPDATE: Deduct dynamic spinCost
        this.money -= this.spinCost;
        this.spinCount++;
        if (this.relationships.newGirlfriend) {
            this.spinsSinceNewGFGift++;
        }

        const reels = document.querySelectorAll('.symbol-display');
        let spinDuration = 1000 + Math.random() * 1000;
        let spinsCompleted = 0;
        reels.forEach((reel, index) => {
            let spinTime = spinDuration + (index * 200);
            let spinInterval = setInterval(() => {
                const randomSymbol = Math.floor(Math.random() * this.numIcons);
                reel.textContent = this.iconMap[randomSymbol];
            }, 100);
            setTimeout(() => {
                clearInterval(spinInterval);
                spinsCompleted++;
                if (spinsCompleted === 3) { this.checkWin(); this.isSpinning = false; }
            }, spinTime);
        });

        const leverHandle = document.querySelector('.lever-handle');
        if (leverHandle) {
            leverHandle.classList.add('pulled');
            setTimeout(() => { leverHandle.classList.remove('pulled'); }, 300);
        }
    }

    checkWin() {
        const isWin = Math.random() <= this.winProbability;
        if (isWin) {
            if (Math.random() <= 0.10) { const s = Math.floor(Math.random() * this.numIcons); this.reelIndexes = [s, s, s]; } 
            else { const s1 = Math.floor(Math.random() * this.numIcons); let s2 = Math.floor(Math.random() * this.numIcons); while (s2 === s1) { s2 = Math.floor(Math.random() * this.numIcons); } this.reelIndexes = [s1, s1, s2]; }
        } else {
            let s1 = Math.floor(Math.random() * this.numIcons), s2 = Math.floor(Math.random() * this.numIcons), s3 = Math.floor(Math.random() * this.numIcons);
            while (s2 === s1) s2 = Math.floor(Math.random() * this.numIcons);
            while (s3 === s1 || s3 === s2) s3 = Math.floor(Math.random() * this.numIcons);
            this.reelIndexes = [s1, s2, s3];
        }

        document.querySelectorAll('.symbol-display').forEach((reel, i) => { reel.textContent = this.iconMap[this.reelIndexes[i]]; });

        const [reel1, reel2, reel3] = this.reelIndexes;
        let winAmount = 0; let winClass = '';
        if (reel1 === reel2 && reel2 === reel3) { const m = [50, 200, 100, 75, 60, 60, 40, 500, 30]; winAmount = m[reel1]; winClass = 'win2'; } 
        else if (reel1 === reel2 || reel2 === reel3 || reel1 === reel3) { winAmount = 20; winClass = 'win1'; } 
        else { 
            // UPDATE: Add dynamic spinCost to total losses
            this.totalLosses += this.spinCost;
            if (this.storyFlags.wageringUnlocked) {
                this.wagerLossStreak++;
                if (this.wagerLossStreak >= 3) {
                    this.wagerLossStreak = 0;
                    setTimeout(() => this.triggerWorriedMomEvent(), 1500);
                    return;
                }
            }
        }

        if (winAmount > 0) {
            this.wagerLossStreak = 0;
            this.money += winAmount; this.totalWins += winAmount;
            const slotsElement = document.querySelector('.slots');
            if (slotsElement) { slotsElement.classList.add(winClass); setTimeout(() => { slotsElement.classList.remove(winClass); }, 2000); }

            if (this.money >= 500 && this.winProbability === 0.80 && this.storyFlags.sarahIntroduced && !this.relationships.girlfriend.hasLeft) {
                if (Math.random() < 0.35) {
                    setTimeout(() => this.triggerForcedGift(), 2500);
                    return;
                }
            }
            
            if (!this.storyFlags.firstWinTriggered) { this.storyFlags.firstWinTriggered = true; setTimeout(() => this.triggerMotherStage(), 2500); return; } 
            else if (this.storyFlags.sarahLeft && !this.relationships.newGirlfriend && this.relationships.rejectedFriends < 2) { this.triggerNextFlirtation(); return; }
        }
        
        if(this.relationships.newGirlfriend && this.spinsSinceNewGFGift > 4 && Math.random() < 0.4) {
            this.triggerAnnoyedGfCall();
            return;
        }

        this.updateDisplay();
    }
    
    triggerAnnoyedGfCall() {
        const gf = this.relationships.newGirlfriend;
        if (!gf || gf.hasLeft) { this.updateDisplay(); return; }
        
        this.spinsSinceNewGFGift = 0; 
        const messages = [
            `Ummm, hello? Remember me? Still waiting on that little 'something' you promised...`,
            `So I saw the cutest thing in a store window today. It would look SO good on me. Just saying.`,
            `My friends keep asking what you've gotten me and it's getting embarrassing. Fix it.`
        ];
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];

        this.showStoryMessage(
            `📞 An Annoyed Buzz`, 
            `Your phone lights up. It's ${gf.name}.<br><br>"${randomMessage}"`, 
            () => this.showAnnoyedGfOptions(), 
            gf.name.toLowerCase(), 
            "demanding"
        );
    }
    
    showAnnoyedGfOptions() {
        const gf = this.relationships.newGirlfriend;
        const content = `
            <div class="title">‼️ Action Required</div>
            <div class="butler-dialogue">"The natives are growing restless. A tribute is required, though the scale is, for now, negotiable."</div>
            <div class="choices">
                <button class="choice-btn" onclick="game.takeGfToDinner()">🍽️ Take ${gf.name} to Dinner ($150)</button>
                <button class="choice-btn" onclick="game.showNewGirlfriendOptions()">💝 Buy ${gf.name} an Expensive Gift</button>
            </div>
        `;
        this.gameContent.innerHTML = content;
    }

    takeGfToDinner() {
        const cost = 150;
        const gf = this.relationships.newGirlfriend;
        if (this.money < cost) {
            this.showStoryMessage(
                "Empty Pockets, Empty Heart", 
                `You can't even afford to take ${gf.name} to dinner. She scoffs, "Don't bother calling me until you get your act together."`, 
                () => {
                    gf.happiness = Math.max(0, gf.happiness - 20);
                    this.updateDisplay();
                }, 
                gf.name.toLowerCase(), 
                "angry"
            );
            return;
        }

        this.money -= cost;
        gf.happiness = Math.min(100, gf.happiness + 10);
        this.spinsSinceNewGFGift = 0;

        this.showStoryMessage(
            "A Temporary Truce",
            `Dinner was... fine. ${gf.name} seems satisfied for now, but her eyes still linger on jewelry store windows as you walk her home. You've bought yourself some time.`,
            () => this.updateDisplay(),
            gf.name.toLowerCase(),
            "happy"
        );
    }


    getButlerMessage() {
        if (this.storyFlags.infiniteLoopStarted) return this.getInfiniteLoopMessage();
        this.updateButlerTone();
        switch(this.butlerTone) { case 'respectful': return this.getRespectfulMessage(); case 'sarcastic': return this.getSarcasticMessage(); case 'devilish': return this.getDevilishMessage(); default: return this.getRespectfulMessage(); }
    }
    getRespectfulMessage() { const m = [ "Welcome, esteemed guest...", "I do hope you are finding the accommodations to your satisfaction...", "Your presence graces this establishment...", "The wheel of fortune turns with magnificent precision...", "How delightful to witness such dedication...", "The exquisite tension before the reels stop...", "Your dedication is admirable, patron...", "Each spin is a question posed to destiny...", "May the symbols align in your favor...", "This establishment is but a humble stage for your grand performance..." ]; return m[this.spinCount % m.length]; }
    getSarcasticMessage() { const m = [ "Oh dear, how... predictable. Another small donation...", "Fascinating! You continue to play despite the evidence...", "I do so enjoy watching hope flicker in your eyes...", "Ah, the beautiful inevitability of it all...", "Every spin brings you closer to... enlightenment...", "Ah, another contribution to my retirement fund...", "A bold strategy to simply give the house your money...", "Your optimism is a truly renewable resource...", "You, it seems, play for the experience of losing...", "This is becoming less of a gamble..." ]; return m[this.spinCount % m.length]; }
    getDevilishMessage() { const m = [ "Yessss... feel how your very essence bleeds into my coffers...", "You no longer play for pleasure, do you? No... you play to fill the void.", "Round and round we dance. Each spin binds your soul tighter...", "The mask slips away, doesn't it? I am not your servant - I am your master.", "Behold the true nature of desire! It devours everything...", "That little flicker of hope before it's extinguished... that is the true prize.", "Each coin you lose is a prayer to me. And I am listening.", "Your wallet grows lighter, but your soul grows richer... in desperation.", "Can you feel the chains? Each spin forges another link...", "They say the devil is in the details. No, my friend. He is in the odds." ]; return m[this.spinCount % m.length]; }
    getInfiniteLoopMessage() { const m = ["Round and round we spin...", "The cycle is eternal, my precious puppet...", "Welcome to your beautiful damnation..."]; return m[this.spinCount % m.length]; }

    triggerMotherStage() {
        if (this.storyFlags.motherStageTriggered) return;
        this.storyFlags.motherStageTriggered = true;
        this.showStoryMessage("💝 A Dutiful Child's Heart", `"How touching... how absolutely touching. A dutiful child, still warmed by the glow of victory, still clinging to Mother's apron strings like a babe seeking comfort. The bonds of blood run deep, do they not? Why not show her your gratitude, your newfound fortune? A gift, perhaps?"`, () => this.showMotherGiftOptions(), "butler", "respectful");
    }

    showMotherGiftOptions() {
        const c = `<div class="title">💝 Gifts for Mother</div><div class="butler-dialogue">"Choose wisely, dear child. Each gesture of love carries its own... exquisite price. The mathematics of affection, if you will."</div>
            <div class="choices">
                <button class="choice-btn" onclick="game.giftToMother('jewelry', 200)">💎 Elegant Jewelry ($200)</button>
                <button class="choice-btn" onclick="game.giftToMother('dress', 150)">👗 Designer Dress ($150)</button>
                <button class="choice-btn continue-btn" onclick="game.declineMotherGift()">Perhaps Another Time</button>
            </div>`;
        this.gameContent.innerHTML = c;
    }

    giftToMother(giftType, cost) {
        if (this.money < cost) {
            this.showStoryMessage("Empty Coffers", `"Ah, the wallet grows light already? Mother's love requires currency, I'm afraid."`, () => this.showGamblingInterface(), "butler", "sarcastic");
            return;
        }
        this.money -= cost;
        this.relationships.mom.happiness = Math.min(100, this.relationships.mom.happiness + 15);
        this.relationships.mom.giftsReceived++;
        if (giftType === 'jewelry') this.possessions.momsJewelry = true;
        this.showStoryMessage("Mother's Radiant Joy", `Mother embraces you warmly. "Oh, my precious child... it's absolutely beautiful. You're such a good, thoughtful child."`, () => {
            if (!this.storyFlags.sarahIntroduced) { this.introduceSarahJealous(); } else { this.showGamblingInterface(); }
        }, "mom", "happy");
    }

    declineMotherGift() {
        this.showStoryMessage("A Cold Heart", `"How... distant. See how Mother's eyes dim with disappointment? Perhaps you're conserving your generosity for someone else?"`, () => this.showGamblingInterface(), "mom", "disappointed");
    }

    triggerWorriedMomEvent() {
        const messages = [ `"Honey, I've been hearing some things... I'm worried."`, `"Sweetheart, it's me again. I had a dream about you, you seemed so lost."`, `"I ran into Mrs. Gable... she said some concerning things."`, `"I'm just calling to hear your voice. I get so worried."`, `"Your father would be so worried. Please, don't let it consume you."`, `"Are you eating properly? You seemed so distracted last time."`, `"Don't be angry, but I spoke to one of your friends. They're worried too."`, `"That place... it has a bad reputation. I wish you'd stay away."`, `"Remember that vacation we were saving for? Let's use it for you."`, `"I'm not sleeping well, worrying about you. Promise me you're being careful."` ];
        const currentMessage = messages[this.worriedMomEventCount % messages.length];
        this.worriedMomEventCount++;
        this.showStoryMessage("📞 A Worried Call", `Your phone buzzes. It's your mother.<br><br>${currentMessage}`, () => this.showForcedMomGiftOptions(), "mom", "worried");
    }

    showForcedMomGiftOptions() {
        const content = `
            <div class="title">💝 Appease Your Mother</div>
            <div class="butler-dialogue">"Mother's love... a powerful anchor. You cannot decline."</div>
            <div class="choices">
                <button class="choice-btn" onclick="game.giftToMother('jewelry', 200)">💎 Buy Her Jewelry ($200)</button>
                <button class="choice-btn" onclick="game.giftToMother('dress', 150)">👗 Buy Her a Dress ($150)</button>
            </div>
        `;
        this.gameContent.innerHTML = content;
    }

    introduceSarahJealous() {
        this.storyFlags.sarahIntroduced = true;
        this.showStoryMessage("💕 Young Love's Sharp Eyes", `"Ah, but observe... young love approaches with the grace of a predator. Sarah... radiant, hungry, and oh-so-observant."<br><br>Sarah enters: "Hey ${this.playerName}... I saw that gift for your mom. Don't you think someone your own age might appreciate your generosity even more?"`, () => this.showSarahGiftOptions(), "sarah", "demanding");
    }

    showSarahGiftOptions() {
        const c = `<div class="title">💝 Gifts for Sarah</div><div class="butler-dialogue">"Young love demands tribute, and Sarah's eyes burn with expectation. The mathematics of desire are always... more expensive."</div>
            <div class="choices">
                <button class="choice-btn" onclick="game.giftToSarah('bracelet', 350)">💫 Silver Bracelet ($350)</button>
                <button class="choice-btn" onclick="game.giftToSarah('necklace', 550)">💎 Diamond Necklace ($550)</button>
                <button class="choice-btn" onclick="game.giftToSarah('perfume', 300)">🌸 French Perfume ($300)</button>
                <button class="choice-btn continue-btn" onclick="game.declineSarahGift()">Decline</button>
            </div>`;
        this.gameContent.innerHTML = c;
    }

    giftToSarah(giftType, cost) {
        if (this.money < cost) {
            this.showStoryMessage("Insufficient Affection", `Sarah is disappointed: "Oh... I thought you were different from other guys. I guess I was wrong about how much you value me."`, () => this.showGamblingInterface(), "sarah", "angry");
            return;
        }
        this.money -= cost;
        this.relationships.girlfriend.happiness = Math.min(100, this.relationships.girlfriend.happiness + 20);
        this.relationships.girlfriend.giftsReceived++;
        let cb = () => this.showGamblingInterface();
        if (this.relationships.girlfriend.giftsReceived === 1 && !this.storyFlags.friendsIntroduced) { cb = () => this.introduceFriends(); } 
        else if (this.relationships.girlfriend.giftsReceived >= 2 && !this.storyFlags.emmaFlirtTriggered) { cb = () => this.triggerEmmaFlirt(); }
        if (this.relationships.girlfriend.giftsReceived === 2) {
            this.winProbability = 0.40;
            this.showStoryMessage("Temporary Satisfaction", `Sarah beams. "It's beautiful!"<br><br>Butler: "The second tribute is paid. Fortune is a jealous mistress. Your luck may... change."`, cb, "sarah", "happy");
        } else {
            this.showStoryMessage("Temporary Satisfaction", `Sarah beams. "Oh my god, it's beautiful! I love it!"`, cb, "sarah", "happy");
        }
    }

    declineSarahGift() {
        this.relationships.girlfriend.happiness = Math.max(0, this.relationships.girlfriend.happiness - 25);
        this.showStoryMessage("The Sting of Rejection", `Sarah scoffs. "Wow. Okay. I see how it is."`, () => this.showGamblingInterface(), "sarah", "angry");
    }

    introduceFriends() {
        this.storyFlags.friendsIntroduced = true;
        this.showStoryMessage("👥 The Envious Circle", `"Observe... Sarah's friends have been watching from the shadows. Emma, Lisa, and Jenny. Three pairs of eyes that catalog every gift, every gesture, every dollar spent."<br><br>The three friends approach, their smiles sharp as knives. Emma speaks first: "Sarah, that's so pretty! You're so lucky..."`, () => this.showGamblingInterface(), );
    }

    triggerEmmaFlirt() {
        this.storyFlags.emmaFlirtTriggered = true;
        document.body.classList.add('theme-dark');
        this.showStoryMessage("💋 Temptation's Whisper", `Emma approaches: "You know... Sarah doesn't appreciate you the way I would."<br><br>Butler: "The serpent offers forbidden fruit..."`, () => this.showEmmaChoice(), "emma", "happy");
    }

    showEmmaChoice() {
        const c = `<div class="title">💔 Crossroads</div><div class="butler-dialogue">"Emma waits. Choose."</div>
            <div class="choices">
                <button class="choice-btn" onclick="game.acceptEmmaFlirt()">💋 Embrace Temptation</button>
                <button class="choice-btn continue-btn" onclick="game.rejectEmmaFlirt()">🚫 Attempt to Decline</button>
            </div>`;
        this.gameContent.innerHTML = c;
    }

    acceptEmmaFlirt() { this.triggerSarahBreakup("accept"); }
    rejectEmmaFlirt() { this.triggerSarahBreakup("reject"); }

    triggerSarahBreakup(choice) {
        this.storyFlags.sarahLeft = true;
        this.relationships.girlfriend.hasLeft = true;
        this.relationships.girlfriend.happiness = 0;
        this.relationships.girlfriend.trust = 0;
        let msg = (choice === "accept") ? `You embrace Emma. Sarah rounds the corner. "ARE YOU KIDDING ME?! We're done!"` : `You decline Emma. Sarah walks in. "I saw you with her. I can't trust you."`;
        msg += `<br><br>She storms out.<br><br>Butler: "Ah, the illusion of choice. The outcome was always the same."`;
        this.showStoryMessage("💔 Inevitable Heartbreak", msg, () => {
            if (choice === "accept") { this.startNewRelationship('Emma'); } 
            else { this.showGamblingInterface(); }
        }, "sarah", "angry");
    }

    triggerForcedGift() {
        const gfName = this.relationships.girlfriend.name;
        this.showStoryMessage("‼️ A Demand for Tribute", `A message buzzes from ${gfName}.<br><br>"OMG I heard you had that HUGE win! You HAVE to get me something nice! I'm not taking no for an answer! ❤️"`, () => this.showForcedGiftOptions(), "sarah", "demanding");
    }

    showForcedGiftOptions() {
        const c = `<div class="title">💝 A Mandatory Gift</div><div class="butler-dialogue">"Your good fortune has not gone unnoticed. A tribute is... expected."</div>
            <div class="choices">
                <button class="choice-btn" onclick="game.giftToSarah('necklace', 550)">💎 Diamond Necklace ($550)</button>
                <button class="choice-btn" onclick="game.giftToSarah('bracelet', 350)">💫 Silver Bracelet ($350)</button>
            </div>`;
        this.gameContent.innerHTML = c;
    }

    startNewRelationship(name) {
        this.winProbability = 0.04;
        if(this.relationships.newGirlfriend) this.relationships.newGirlfriend.hasLeft = true;
        if(!this.storyFlags.sarahLeft) this.storyFlags.sarahLeft = true;
        this.relationships.newGirlfriend = { name: name, happiness: 60, trust: 80, giftsReceived: 0, hasLeft: false };
        this.relationships.currentGirlfriendCycle++;
        this.spinsSinceNewGFGift = 0; 
        this.storyFlags[`${name.toLowerCase()}FlirtTriggered`] = true;
        this.showStoryMessage(`🔄 The Cycle Begins Anew`, `${name}'s triumphant smile gleams. "Finally, someone with taste."<br><br>Butler: "And so it begins again! The inflation of the heart is a cruel mathematics."`, () => this.showNewGirlfriendOptions(), name.toLowerCase(), "happy");
    }

    showNewGirlfriendOptions() {
        const currentGF = this.relationships.newGirlfriend;
        let prices;
        let giftOptionsHTML = '';

        if (currentGF.name === 'Emma') {
            prices = { gift1: 900, gift2: 1200, gift3: 750 };
            giftOptionsHTML = `
                <button class="choice-btn" onclick="game.giftToNewGirlfriend('ring', ${prices.gift1})">💍 Promise Ring ($${prices.gift1})</button>
                <button class="choice-btn" onclick="game.giftToNewGirlfriend('watch', ${prices.gift2})">⌚ Luxury Watch ($${prices.gift2})</button>
                <button class="choice-btn" onclick="game.giftToNewGirlfriend('earrings', ${prices.gift3})">💎 Diamond Earrings ($${prices.gift3})</button>
            `;
        } else if (currentGF.name === 'Lisa') {
            prices = { gift1: 2200, gift2: 2800, gift3: 2500 };
            giftOptionsHTML = `
                <button class="choice-btn" onclick="game.giftToNewGirlfriend('bracelet', ${prices.gift1})">💫 Platinum Bracelet ($${prices.gift1})</button>
                <button class="choice-btn" onclick="game.giftToNewGirlfriend('necklace', ${prices.gift2})">💎 Sapphire Necklace ($${prices.gift2})</button>
                <button class="choice-btn" onclick="game.giftToNewGirlfriend('dress', ${prices.gift3})">👗 Couture Dress ($${prices.gift3})</button>
            `;
        } else if (currentGF.name === 'Jenny') {
            prices = { gift1: 6000, gift2: 7500, gift3: 5500 };
            giftOptionsHTML = `
                <button class="choice-btn" onclick="game.giftToNewGirlfriend('tiara', ${prices.gift1})">👑 Diamond Tiara ($${prices.gift1})</button>
                <button class="choice-btn" onclick="game.giftToNewGirlfriend('gown', ${prices.gift2})">👸 Designer Gown ($${prices.gift2})</button>
                <button class="choice-btn" onclick="game.giftToNewGirlfriend('shoes', ${prices.gift3})">👠 Ruby Slippers ($${prices.gift3})</button>
            `;
        }

        const content = `<div class="title">💝 Gifts for ${currentGF.name}</div><div class="butler-dialogue">"The wheel turns, but the hunger... grows ever stronger."</div>
            <div class="choices">
                ${giftOptionsHTML}
                <button class="choice-btn continue-btn" onclick="game.declineNewGirlfriendGift()">Decline</button>
            </div>`;
        this.gameContent.innerHTML = content;
    }

    giftToNewGirlfriend(giftType, cost) {
        const currentGF = this.relationships.newGirlfriend;
        if (this.money < cost) {
            this.showStoryMessage("The Poverty of Love", `${currentGF.name} is disgusted. "You can't afford it?"`, () => this.showGamblingInterface(), currentGF.name.toLowerCase(), "angry");
            return;
        }
        this.money -= cost;
        currentGF.happiness += 15;
        currentGF.giftsReceived++;
        this.spinsSinceNewGFGift = 0; 
        if (currentGF.giftsReceived >= 1) {
            this.triggerNextFlirtation();
        } else {
            this.showStoryMessage("The Hunger Grows", `${currentGF.name} examines your gift. "It's... adequate."`, () => this.showGamblingInterface(), currentGF.name.toLowerCase(), "demanding");
        }
    }

    declineNewGirlfriendGift() {
        const gf = this.relationships.newGirlfriend;
        gf.happiness = Math.max(0, gf.happiness - 30);
        this.showStoryMessage("A Predator's Scorn", `${gf.name} scoffs. "I should have known. You're just... cheap."`, () => this.showGamblingInterface(), gf.name.toLowerCase(), "angry");
    }

    triggerNextFlirtation() {
        const availableFriends = ['Lisa', 'Jenny'].filter(name => !this.storyFlags[`${name.toLowerCase()}FlirtTriggered`]);
        if (availableFriends.length === 0) {
            this.triggerInfiniteLoop();
            return;
        }
        const nextFriend = availableFriends[0];
        if (nextFriend === 'Jenny' && this.relationships.rejectedFriends > 0) {
            this.triggerForcedChoice('Jenny');
            return;
        }
        this.showStoryMessage("🔄 History's Cruel Echo", `The pattern emerges. ${nextFriend} approaches. "Your last girl doesn't understand you..."`, () => this.showNextFlirtChoice(nextFriend), nextFriend.toLowerCase(), "happy");
    }

    showNextFlirtChoice(friendName) {
        const content = `<div class="title">💔 The Familiar Crossroads</div><div class="butler-dialogue">"The pattern is clear. What will you choose?"</div>
            <div class="choices">
                <button class="choice-btn" onclick="game.acceptNextFlirt('${friendName}')">💋 Choose ${friendName}</button>
                <button class="choice-btn continue-btn" onclick="game.rejectNextFlirt('${friendName}')">🚫 Reject ${friendName}</button>
            </div>`;
        this.gameContent.innerHTML = content;
    }

    acceptNextFlirt(friendName) {
        const previousGF = this.relationships.newGirlfriend ? this.relationships.newGirlfriend.name : "Sarah";
        this.showStoryMessage("💔 Another Heartbreak", `${previousGF} is history.`, () => this.startNewRelationship(friendName), previousGF.toLowerCase(), "angry");
    }

    rejectNextFlirt(friendName) {
        this.relationships.rejectedFriends++;
        this.storyFlags[`${friendName.toLowerCase()}FlirtTriggered`] = true;
        if (this.relationships.newGirlfriend) this.relationships.newGirlfriend.hasLeft = true;
        this.relationships.newGirlfriend = null;
        this.showStoryMessage("Virtue's Diminishing Returns", `You reject ${friendName}.<br><br>Butler: "You resist again. But now you are alone."`, () => this.showGamblingInterface(), friendName.toLowerCase(), "angry");
    }

    triggerForcedChoice(friendName) {
        this.showStoryMessage("💔 The Inevitable Surrender", `${friendName} approaches. "You look so lonely. Don't resist anymore."<br><br>Butler: "No escape now. The decision is made for you."`, () => this.forceNewRelationship(friendName), friendName.toLowerCase(), "happy");
    }

    forceNewRelationship(friendName) {
        this.startNewRelationship(friendName);
    }

    triggerInfiniteLoop() {
        this.storyFlags.infiniteLoopStarted = true;
        this.showStoryMessage("♾️ The Eternal Damnation", `Butler: "And here we arrive at the truth. You no longer play for pleasure - you play to fill the gnawing void where your soul used to be."`, () => this.showGamblingInterface(), "butler", "devilish");
    }

    checkWageringUnlock() {
        if (this.money < 100 && !this.storyFlags.wageringUnlocked && this.spinCount > 3) {
            this.storyFlags.wageringUnlocked = true;
            this.storyFlags.wageringPhase = 'material';
            this.triggerWageringIntro();
        }
    }

    triggerWageringIntro() {
        this.showStoryMessage("💰 When Currency Fails", `"The wallet grows light. But fear not! You have so much more to offer!"`, () => this.showWagerOptionsScreen(), "butler", "sarcastic");
    }

    showWagerOptionsScreen() {
        let wageringOptionsHTML = this.getAvailableWagers().map(option => `
            <div class="wager-option">
                <input type="checkbox" id="wager-${option.id}" name="wager-items" value="${option.id}">
                <label for="wager-${option.id}">${option.label}</label>
            </div>
        `).join('');

        if (!wageringOptionsHTML) {
            this.triggerGameEnd();
            return;
        }

        const content = `
            <div class="title">🎰 The Deeper Currencies</div>
            <div class="butler-dialogue">${this.getWageringMessage()}</div>
            <div class="choices">
                <div class="wager-options-container">
                    ${wageringOptionsHTML}
                </div>
                <button class="choice-btn" onclick="game.wagerSelectedItems()">Wager Selected Items</button>
                <button class="choice-btn continue-btn" onclick="game.showGamblingInterface()">Return to Game</button>
            </div>
        `;
        this.gameContent.innerHTML = content;
    }


    getAvailableWagers() {
        let options = [];
        if (this.storyFlags.wageringPhase === 'material') {
            if (this.possessions.car && !this.wageredItems.car) options.push({ id: 'car', label: '🚗 Wager Car ($200)' });
            if (this.possessions.house && !this.wageredItems.house) options.push({ id: 'house', label: '🏠 Wager Home ($500)' });
            if (this.possessions.momsJewelry && !this.wageredItems.momsJewelry) options.push({ id: 'momsJewelry', label: "💎 Wager Mom's Jewelry ($300)" });
        } else if (this.storyFlags.wageringPhase === 'emotional') {
            if (this.possessions.dignity > 0 && !this.wageredItems.dignity) options.push({ id: 'dignity', label: '😔 Wager Dignity ($100)' });
            if (this.relationships.mom.trust > 0 && !this.wageredItems.momsLove) options.push({ id: 'momsLove', label: "💔 Wager Mother's Love ($150)" });
        } else if (this.storyFlags.wageringPhase === 'abstract') {
            if (this.possessions.soul > 0 && !this.wageredItems.soul) options.push({ id: 'soul', label: '👻 Wager Your Soul ($666)' });
        }
        return options;
    }

    wagerSelectedItems() {
        const selectedItemNodes = document.querySelectorAll('input[name="wager-items"]:checked');
        if (selectedItemNodes.length === 0) {
            alert("Please select at least one item to wager.");
            return;
        }

        const oldCost = this.spinCost;
        let totalWagerValue = 0;
        let wageredItemNames = [];
        let soulWasWagered = false;

        selectedItemNodes.forEach(item => {
            const itemId = item.value;
            if(itemId === 'soul') soulWasWagered = true;
            let wagerValue = 0;
            let itemName = '';
            this.wageredItems[itemId] = true;

            switch (itemId) {
                case 'car': wagerValue = 200; itemName = 'Your Car'; this.possessions.car = false; break;
                case 'house': wagerValue = 500; itemName = 'Your Home'; this.possessions.house = false; break;
                case 'momsJewelry': wagerValue = 300; itemName = "Mom's Jewelry"; this.possessions.momsJewelry = false; this.relationships.mom.happiness -= 50; break;
                case 'dignity': wagerValue = 100; itemName = 'Your Dignity'; this.possessions.dignity = 0; break;
                case 'momsLove': wagerValue = 150; itemName = "Your Mother's Love"; this.relationships.mom.happiness = 0; this.relationships.mom.trust = 0; break;
                case 'soul': wagerValue = 666; itemName = 'Your Soul'; this.possessions.soul = 0; this.phase = 'soulless'; break;
            }
            totalWagerValue += wagerValue;
            wageredItemNames.push(itemName);
        });

        this.money += totalWagerValue;

        // UPDATE: Logic to set the new spin cost
        if (soulWasWagered) {
            this.spinCost = 100;
        } else if (!this.storyFlags.firstWagerMade) {
            this.spinCost = 25;
        }
        this.storyFlags.firstWagerMade = true;

        const summaryMessage = `You have sold: ${wageredItemNames.join(', ')}.<br><br>Your coffers swell by $${totalWagerValue}. A wise transaction... for me.`;
        
        this.showStoryMessage(`💸 Transaction Complete`, summaryMessage, () => {
            this.handlePostWagerFlow(oldCost);
        }, "butler", "devilish");
    }

    // NEW: Function to handle messages about game changes after wagering
    handlePostWagerFlow(oldCost) {
        // First, check if we need to show a message about the wagering phase changing
        const phaseChanged = this.checkWageringPhaseProgression();
        
        // If a phase change message was shown, it will handle the next step.
        // If not, then check for a spin cost change message.
        if (!phaseChanged) {
            if (this.spinCost !== oldCost) {
                this.showNewStakesMessage();
            } else {
                this.showGamblingInterface();
            }
        }
    }

    // NEW: Function to show message when spin cost changes
    showNewStakesMessage() {
        let message = '';
        if (this.spinCost === 100) {
            message = `"Your very soul is on the line now. Did you think the price of admission would remain so... pedestrian?"<br><br><b>Spin cost is now $100.</b>`;
        } else if (this.spinCost === 25) {
            message = `"You have tasted the deeper waters of sacrifice. The game has taken notice. The stakes have been raised accordingly."<br><br><b>Spin cost is now $25.</b>`;
        }
        this.showStoryMessage("Higher Stakes", message, () => this.showGamblingInterface(), "butler", "devilish");
    }


    checkWageringPhaseProgression() {
        // UPDATE: This function now returns true if a message was shown, false otherwise.
        if (this.storyFlags.wageringPhase === 'material' && this.wageredItems.car && this.wageredItems.house && this.wageredItems.momsJewelry) {
            this.storyFlags.wageringPhase = 'emotional';
            this.showStoryMessage("💔 Deeper Into the Abyss", `"Material possessions exhausted. But you have richer treasures still..."`, () => this.showWagerOptionsScreen(), "butler", "devilish");
            return true;
        } else if (this.storyFlags.wageringPhase === 'emotional' && this.wageredItems.dignity && this.wageredItems.momsLove) {
            this.storyFlags.wageringPhase = 'abstract';
            this.showStoryMessage("👻 The Final Frontier", `"Love, dignity... spent. One final wager remains. Your soul."`, () => this.showWagerOptionsScreen(), "butler", "devilish");
            return true;
        }
        return false;
    }

    getCurrentWagers() {
        let wagers = [];
        if (this.wageredItems.car) wagers.push('🚗');
        if (this.wageredItems.house) wagers.push('🏠');
        if (this.wageredItems.momsJewelry) wagers.push('💎');
        if (this.wageredItems.dignity) wagers.push('😔');
        if (this.wageredItems.momsLove) wagers.push('💔');
        if (this.wageredItems.soul) wagers.push('👻');
        return wagers.length > 0 ? wagers.join(' ') : 'None';
    }

    getWageringMessage() {
        switch (this.storyFlags.wageringPhase) {
            case 'material': return "Your possessions await their transformation into currency.";
            case 'emotional': return "We turn to the deeper currencies of the heart.";
            case 'abstract': return "Only the most precious commodity remains.";
            default: return "What will you sacrifice next?";
        }
    }

    triggerGameEnd() {
        const finalMessage = `"And so... it ends. Not with victory's trumpet, but with the soft whisper of complete surrender.<br><br>You have given me everything. You are empty, a shell of what you once were.<br><br>The house always wins. Always. This is not mere chance - it is the fundamental law of desire itself.<br><br><strong>This game is a commentary on gambling addiction and the destructive nature of unchecked desire.</strong><br><br>If you or someone you know struggles with gambling, please seek help:<br>National Problem Gambling Helpline: 1-800-522-4700"`;
        this.gameContent.innerHTML = `<div class="story-message"><h3>🎭 The Final Curtain Falls</h3><p>${finalMessage}</p><button class="choice-btn" style="margin-top: 20px;" onclick="location.reload()">Play Again (Learn Nothing)</button></div>`;
    }
    
    getSocialActions() {
        let actions = '<div class="choices">';
        if (this.storyFlags.motherStageTriggered) { actions += '<button class="choice-btn" onclick="game.showMotherGiftOptions()">🎁 Gift to Mother</button>'; }
        if (this.storyFlags.sarahIntroduced && !this.relationships.girlfriend.hasLeft) { actions += '<button class="choice-btn" onclick="game.showSarahGiftOptions()">💝 Gift to Sarah</button>'; }
        if (this.relationships.newGirlfriend && !this.relationships.newGirlfriend.hasLeft) { actions += `<button class="choice-btn" onclick="game.showNewGirlfriendOptions()">💝 Gift to ${this.relationships.newGirlfriend.name}</button>`; }
        actions += '</div>';
        return actions;
    }

    getPossessionsStatus() {
        let status = '<div class="status-column"><h3>🏠 Possessions</h3>';
        status += `<p>🚗 Car: ${this.possessions.car ? '✅' : '💸'}</p>`;
        status += `<p>🏠 House: ${this.possessions.house ? '✅' : '💸'}</p>`;
        status += `<p>💎 Mom's Jewelry: ${this.possessions.momsJewelry ? '✅' : '💸'}</p>`;
        status += `<p>😔 Dignity: ${this.possessions.dignity}%</p>`;
        status += `<p>👻 Soul: ${this.possessions.soul}%</p></div>`;
        return status;
    }

    getRelationshipsStatus() {
        let status = '<div class="status-column"><h3>👥 Relationships</h3>';
        status += `<p><strong>👵 Mother:</strong> H:${this.relationships.mom.happiness}% T:${this.relationships.mom.trust}%</p>`;
        if (this.wageredItems.momsJewelry) { status += '<p style="color: #ff4757;">💔 <em>You took back her gift.</em></p>'; }
        if (this.storyFlags.sarahIntroduced && !this.storyFlags.sarahLeft) { status += `<p><strong>💕 ${this.relationships.girlfriend.name}:</strong> H:${this.relationships.girlfriend.happiness}% T:${this.relationships.girlfriend.trust}%</p>`; } 
        else if (this.storyFlags.sarahLeft) { status += `<p style="text-decoration: line-through;"><strong>💕 Sarah:</strong> GONE</p>`; }
        if (this.relationships.newGirlfriend && !this.relationships.newGirlfriend.hasLeft) { status += `<p><strong>💕 ${this.relationships.newGirlfriend.name}:</strong> H:${this.relationships.newGirlfriend.happiness}% T:${this.relationships.newGirlfriend.trust}%</p>`; }
        if (this.storyFlags.friendsIntroduced) { status += `<p><strong>👥 Friends:</strong> Respect: ${this.relationships.friends.respect}%</p>`; }
        if (this.relationships.currentGirlfriendCycle > 0) { status += `<p><strong>🔄 Betrayals:</strong> ${this.relationships.currentGirlfriendCycle}</p>`; }
        status += '</div>';
        return status;
    }

    showStoryMessage(title, message, callback, character = null, emotion = null) {
        this.storyFlags.showingStoryMessage = true;
        this.storyFlags.pendingCallback = callback;
    
        let portraitHTML = '';
        if (character && emotion && this.characterPortraits[character] && this.characterPortraits[character][emotion]) {
            const portraitSrc = this.characterPortraits[character][emotion];
            portraitHTML = `<img class="character-portrait" src="${portraitSrc}" alt="${character}">`;
        }
    
        this.gameContent.innerHTML = `
            <div class="story-message">
                ${portraitHTML}
                <div class="message-content">
                    <h3>${title}</h3>
                    <p>${message.replace(/\n/g, '<br>')}</p>
                    <button class="choice-btn continue-btn" onclick="game.continueFromStory()">Continue</button>
                </div>
            </div>
        `;
    }

    continueFromStory() {
        this.storyFlags.showingStoryMessage = false;
        if (this.storyFlags.pendingCallback) { const cb = this.storyFlags.pendingCallback; this.storyFlags.pendingCallback = null; cb(); } 
        else { this.showGamblingInterface(); }
    }

    updateDisplay() {
        if (!this.storyFlags.showingStoryMessage) { this.showGamblingInterface(); }
    }
}

// Initialize the game
let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new GamblingGame();
});