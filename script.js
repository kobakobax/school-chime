const SOUNDS = {
    bell1: {
        name: "ウエストミンスターTOA",
        file: "sounds/bell1.m4a"
    },
    bell2: {
        name: "ウエストミンスターvictor電子",
        file: "sounds/bell2.m4a"
    },
    bell3: {
        name: "ウエストミンスターvictor",
        file: "sounds/bell3.m4a"
    },
    bell4: {
        name: "ウエストミンスターPanasonic",
        file: "sounds/bell4.m4a"
    },
    bell5: {
        name: "慶應義塾三田矢上チャイム",
        file: "sounds/慶應義塾三田矢上チャイム.m4a"
    },
    bell6: {
        name: "慶應義塾日吉チャイム",
        file: "sounds/慶應義塾日吉チャイム.m4a"
    }
};
let audioContext;
const audioBuffers = {};
async function loadSounds() {

    audioContext = new (window.AudioContext || window.webkitAudioContext)();

    for (const key in SOUNDS) {

        const response = await fetch(SOUNDS[key].file);

        const arrayBuffer =
            await response.arrayBuffer();

        const audioBuffer =
            await audioContext.decodeAudioData(arrayBuffer);

        audioBuffers[key] = audioBuffer;
    }
}
async function playSound(soundKey) {

    console.log("再生前:", audioContext.state);

    if (audioContext.state === "suspended") {

        await audioContext.resume();

        console.log("resume後:", audioContext.state);
    }

    const source =
        audioContext.createBufferSource();

    source.buffer =
        audioBuffers[soundKey];

    source.connect(
        audioContext.destination
    );

    source.onended = () => {
        console.log("再生終了");
    };

    source.start(0);

    console.log("start実行");
}
let schedules = [];
let sessionStarted = false;

const currentTimeEl = document.getElementById("currentTime");
const nextNameEl = document.getElementById("nextName");
const nextTimeEl = document.getElementById("nextTime");
const countdownEl = document.getElementById("countdown");

const soundSelect = document.getElementById("soundSelect");
const bulkSound = document.getElementById("bulkSound");

for(const key in SOUNDS){

    const o1 = document.createElement("option");
    o1.value = key;
    o1.textContent = SOUNDS[key].name;
    soundSelect.appendChild(o1);

    const o2 = document.createElement("option");
    o2.value = key;
    o2.textContent = SOUNDS[key].name;
    bulkSound.appendChild(o2);
}

document.getElementById("startSessionBtn")
.addEventListener("click", async () => {

    try {

        if (!audioContext) {

            audioContext =
                new (window.AudioContext || window.webkitAudioContext)();

            await audioContext.resume();

            console.log("state1:", audioContext.state);

            // iOS解除用の無音再生
            const buffer =
                audioContext.createBuffer(
                    1,
                    1,
                    22050
                );

            const source =
                audioContext.createBufferSource();

            source.buffer = buffer;

            source.connect(
                audioContext.destination
            );

            source.start(0);
        }

        sessionStarted = true;

        await loadSounds();

        console.log("state2:", audioContext.state);

        console.log("音声有効");

    } catch(error) {

        console.error(error);

        alert("音声初期化失敗");
    }

});

document.getElementById("fullscreenBtn")
.addEventListener("click", () => {

    if(!document.fullscreenElement){
        document.documentElement.requestFullscreen();
    }else{
        document.exitFullscreen();
    }
});

const inputType =
document.getElementById("inputType");

inputType.addEventListener("change", () => {

    const absoluteTime =
    document.getElementById("absoluteTime");

    const relativeValue =
    document.getElementById("relativeValue");

    const relativeUnit =
    document.getElementById("relativeUnit");

    if(inputType.value === "absolute"){

        absoluteTime.style.display = "";

        relativeValue.style.display = "none";
        relativeUnit.style.display = "none";

    }else{

        absoluteTime.style.display = "none";

        relativeValue.style.display = "";
        relativeUnit.style.display = "";
    }
});

document.getElementById("addBtn")
.addEventListener("click", addSchedule);

function addSchedule(){

    const name =
    document.getElementById("eventName").value.trim();

    if(!name){
        alert("名称を入力してください");
        return;
    }

    let targetDate;

    if(inputType.value === "absolute"){

        const value =
        document.getElementById("absoluteTime").value;

        if(!value)return;

        const [h,m] =
        value.split(":").map(Number);

        targetDate = new Date();

        targetDate.setHours(h);
        targetDate.setMinutes(m);
        targetDate.setSeconds(0);

    }else{

        const value =
        Number(
        document.getElementById("relativeValue").value);

        const unit =
        document.getElementById("relativeUnit").value;

        targetDate = new Date();

        if(unit==="seconds"){
            targetDate.setSeconds(
                targetDate.getSeconds()+value);
        }

        if(unit==="minutes"){
            targetDate.setMinutes(
                targetDate.getMinutes()+value);
        }

        if(unit==="hours"){
            targetDate.setHours(
                targetDate.getHours()+value);
        }
    }

    schedules.push({
        name,
        time:targetDate,
        sound:soundSelect.value,
        played:false
    });

    updateScheduleList();
}

document.getElementById("applyBulkSound")
.addEventListener("click",()=>{

    schedules.forEach(item=>{
        item.sound = bulkSound.value;
    });

    updateScheduleList();
});

document.getElementById("clearAllBtn")
.addEventListener("click",()=>{
    schedules=[];
    updateScheduleList();
});

function updateScheduleList(){

    schedules.sort(
        (a,b)=>a.time-b.time
    );

    const list =
    document.getElementById("scheduleList");

    list.innerHTML="";

    schedules.forEach((item,index)=>{

        const li =
        document.createElement("li");

        li.className="schedule-item";

        li.innerHTML=`
            <span>
                ${formatTime(item.time)}
                ｜${item.name}
            </span>
        `;

        const del =
        document.createElement("button");

        del.textContent="削除";

        del.className="delete-btn";

        del.onclick=()=>{

            schedules.splice(index,1);

            updateScheduleList();
        };

        li.appendChild(del);

        list.appendChild(li);
    });
}

function formatTime(date){

    return date.toLocaleTimeString(
        "ja-JP",
        {
            hour:"2-digit",
            minute:"2-digit",
            second:"2-digit"
        }
    );
}

function updateClock(){

    const now = new Date();

    currentTimeEl.textContent =
        formatTime(now);

    const future = schedules
        .filter(item=>item.time > now)
        .sort((a,b)=>a.time-b.time);

    if(future.length){

        const next = future[0];

        nextNameEl.textContent =
            next.name;

        nextTimeEl.textContent =
            formatTime(next.time);

        const diff =
            next.time - now;

        const total =
            Math.floor(diff/1000);

        const h =
            Math.floor(total/3600);

        const m =
            Math.floor(
                (total%3600)/60
            );

        const s =
            total%60;

        countdownEl.textContent =
        `${String(h).padStart(2,"0")}:`+
        `${String(m).padStart(2,"0")}:`+
        `${String(s).padStart(2,"0")}`;

    }else{

        nextNameEl.textContent =
            "予定なし";

        nextTimeEl.textContent =
            "--";

        countdownEl.textContent =
            "--:--:--";
    }

    checkChimes();
}

function checkChimes(){

    const now = new Date();

    schedules.forEach(item=>{

        if(
            !item.played &&
            now >= item.time
        ){

            item.played = true;

            if(sessionStarted){
                playSound(item.sound);
            }
        }
    });
}

setInterval(
    updateClock,
    1000
);

updateClock();

window.addEventListener(
    "beforeunload",
    function(e){

        if(schedules.length>0){

            e.preventDefault();

            e.returnValue="";
        }
    }
);

document.getElementById("testSoundBtn")
.addEventListener("click", async () => {

    const selectedSound =
        document.getElementById("soundSelect").value;

    await playSound(selectedSound);

});
