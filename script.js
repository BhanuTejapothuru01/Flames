document.addEventListener('DOMContentLoaded', () => {
    const name1Input = document.getElementById('name1');
    const name2Input = document.getElementById('name2');
    const playBtn = document.getElementById('play-btn');
    const resetBtn = document.getElementById('reset-btn');
    const shareBtn = document.getElementById('share-btn');
    
    const inputSection = document.getElementById('input-section');
    const logicSection = document.getElementById('logic-section');
    const resultSection = document.getElementById('result-section');
    
    const processedName1 = document.getElementById('processed-name1');
    const processedName2 = document.getElementById('processed-name2');
    const finalCountDisplay = document.getElementById('final-count');
    const stepInfo = document.getElementById('step-info');
    const flamesLetters = document.querySelectorAll('.flames-letter');
    
    const resultLetter = document.getElementById('result-letter');
    const resultMeaning = document.getElementById('result-meaning');
    const resultDesc = document.getElementById('result-desc');

    const meanings = {
        'F': { title: 'FRIENDS', desc: "A bond that stands the test of time." },
        'L': { title: 'LOVE', desc: "Hearts beating in perfect cosmic harmony!" },
        'A': { title: 'AFFECTION', desc: "Warmth and care that goes beyond words." },
        'M': { title: 'MARRIAGE', desc: "A lifetime of shared dreams and joy." },
        'E': { title: 'ENEMIES', desc: "A fiery rivalry... or maybe just passion?" },
        'S': { title: 'SIBLINGS', desc: "A protective and eternal connection." }
    };

    playBtn.addEventListener('click', async () => {
        const name1 = name1Input.value.trim();
        const name2 = name2Input.value.trim();

        if (!name1 || !name2) {
            alert('Please enter both names to find your destiny!');
            return;
        }

        await startFlamesProcess(name1, name2);
    });

    name1Input.addEventListener('keypress', (e) => { if(e.key === 'Enter') name2Input.focus(); });
    name2Input.addEventListener('keypress', (e) => { if(e.key === 'Enter') playBtn.click(); });

    resetBtn.addEventListener('click', () => {
        resultSection.classList.add('hidden');
        inputSection.classList.remove('hidden');
        name1Input.value = '';
        name2Input.value = '';
        flamesLetters.forEach(l => {
            l.classList.remove('eliminated', 'active-step');
        });
    });

    shareBtn.addEventListener('click', () => {
        const text = `I just played FLAMES! Our result is ${resultMeaning.innerText}. Try it here!`;
        if (navigator.share) {
            navigator.share({
                title: 'FLAMES Prediction',
                text: text,
                url: window.location.href
            });
        } else {
            alert('Share text copied to clipboard!');
            navigator.clipboard.writeText(text);
        }
    });

    async function startFlamesProcess(n1, n2) {
        inputSection.classList.add('hidden');
        logicSection.classList.remove('hidden');
        
        stepInfo.innerText = "Canceling common letters...";
        processedName1.innerText = n1;
        processedName2.innerText = n2;

        await sleep(1000);

        // Logic to cancel common letters
        let s1 = n1.toLowerCase().replace(/\s/g, '').split('');
        let s2 = n2.toLowerCase().replace(/\s/g, '').split('');

        for (let i = 0; i < s1.length; i++) {
            const index = s2.indexOf(s1[i]);
            if (index !== -1) {
                s1.splice(i, 1);
                s2.splice(index, 1);
                i--;
                
                // Visual feedback during cancellation
                processedName1.innerText = s1.join('') || "None";
                processedName2.innerText = s2.join('') || "None";
                await sleep(100);
            }
        }

        const count = s1.length + s2.length;
        finalCountDisplay.innerText = count;
        
        if (count === 0) {
            stepInfo.innerText = "Perfect match! No letters left.";
            await sleep(1000);
            showResult('L'); // Default to Love if no letters left? Classic rules var. 
            return;
        }

        await sleep(800);
        stepInfo.innerText = `Counting ${count} through FLAMES...`;
        
        await runElimination(count);
    }

    async function runElimination(count) {
        let flames = ['F', 'L', 'A', 'M', 'E', 'S'];
        let currentIndex = 0;

        while (flames.length > 1) {
            // Highlight step
            for (let i = 0; i < count; i++) {
                const letterPos = (currentIndex + i) % flames.length;
                const letterChar = flames[letterPos];
                
                // Visual highlight
                highlightLetter(letterChar);
                await sleep(Math.max(50, 200 - (6 - flames.length) * 20)); // Speed up as letters decrease
                unhighlightLetter(letterChar);
            }

            // Remove letter
            const removeIndex = (currentIndex + count - 1) % flames.length;
            const removed = flames.splice(removeIndex, 1)[0];
            document.querySelector(`[data-letter="${removed}"]`).classList.add('eliminated');
            
            currentIndex = removeIndex % flames.length;
            stepInfo.innerText = `${flames.length} letters remaining...`;
            await sleep(500);
        }

        showResult(flames[0]);
    }

    function highlightLetter(char) {
        const el = document.querySelector(`[data-letter="${char}"]`);
        if (el) el.classList.add('active-step');
    }

    function unhighlightLetter(char) {
        const el = document.querySelector(`[data-letter="${char}"]`);
        if (el) el.classList.remove('active-step');
    }

    function showResult(letter) {
        logicSection.classList.add('hidden');
        resultSection.classList.remove('hidden');
        
        const data = meanings[letter];
        resultLetter.innerText = letter;
        resultMeaning.innerText = data.title;
        resultDesc.innerText = data.desc;
        
        // Add a bit of punch to the result
        resultLetter.style.animation = 'popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
});
