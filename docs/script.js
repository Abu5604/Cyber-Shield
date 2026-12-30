"use strict";
const STORAGE={theme:"cybershield-theme",completed:"cybershield-completed-courses"};
const lessons={basics:{title:"Cybersecurity Fundamentals",text:"Cybersecurity protects systems, networks and information. Learn the CIA triad: confidentiality, integrity and availability. Study authentication, access control, risk management and safe digital practices."},network:{title:"Network Security",text:"Network security protects connected devices and information. Study firewalls, encryption, secure protocols, network segmentation and defensive monitoring."},hacking:{title:"Ethical Hacking",text:"Ethical hacking involves authorized security testing. Always obtain permission, respect the agreed scope, document findings and report vulnerabilities responsibly."},malware:{title:"Malware Awareness",text:"Malware includes ransomware, spyware, viruses and trojans. Learn how to identify suspicious downloads, update software and use reliable security tools."}};
const $=id=>document.getElementById(id); let currentLesson=null;
function getStored(key){try{return localStorage.getItem(key)}catch{return null}}
function setStored(key,value){try{localStorage.setItem(key,value)}catch(e){console.warn("Storage unavailable",e)}}
let completed=[];try{const value=JSON.parse(getStored(STORAGE.completed)||"[]");if(Array.isArray(value))completed=value.filter(x=>Object.hasOwn(lessons,x))}catch{}
function toggleSidebar(close=false){const side=$("sidebar"),btn=$("menuButton");if(!side)return;const open=close?false:!side.classList.contains("open");side.classList.toggle("open",open);if(btn)btn.setAttribute("aria-expanded",String(open))}
document.addEventListener("click",e=>{const side=$("sidebar"),btn=$("menuButton");if(side?.classList.contains("open")&&!side.contains(e.target)&&btn&&!btn.contains(e.target))toggleSidebar(true)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")toggleSidebar(true)});
function applyTheme(theme){const light=theme==="light";document.body.classList.toggle("light",light);const b=$("themeButton");if(b){b.textContent=light?"☾ Dark":"☀ Light";b.setAttribute("aria-label",light?"Switch to dark theme":"Switch to light theme")}}
function toggleTheme(){const next=document.body.classList.contains("light")?"dark":"light";applyTheme(next);setStored(STORAGE.theme,next)}
function updateProgress(){const n=completed.length,total=Object.keys(lessons).length;if($("progressLabel"))$("progressLabel").textContent=`${n} of ${total} courses completed`;if($("progressFill"))$("progressFill").style.width=`${n/total*100}%`}
function showLesson(id){const item=lessons[id];if(!item)return;currentLesson=id;$("lessonTitle").textContent=item.title;$("lessonText").textContent=item.text;const b=$("completeLessonButton");b.textContent=completed.includes(id)?"Completed ✓":"Mark as completed ✓";b.disabled=completed.includes(id);$("lessonBox").hidden=false;$("lessonBox").scrollIntoView({behavior:"smooth",block:"nearest"})}
function completeCurrentLesson(){if(!currentLesson||completed.includes(currentLesson))return;completed.push(currentLesson);setStored(STORAGE.completed,JSON.stringify(completed));updateProgress();const b=$("completeLessonButton");b.textContent="Completed ✓";b.disabled=true}
function closeLesson(){$("lessonBox").hidden=true}
const passwordInput=$("passwordInput");
function checkPassword(){if(!passwordInput)return;const p=passwordInput.value,fill=$("strengthFill"),label=$("strengthText");if(!p){fill.style.width="0";label.textContent="Waiting for input...";label.style.color="";return}let score=0;if(p.length>=12)score++;if(p.length>=16)score++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))score++;if(/\d/.test(p))score++;if(/[^a-zA-Z0-9]/.test(p))score++;if(["password","password123","12345678","qwerty123","admin123"].includes(p.toLowerCase()))score=0;const levels=[["Very Weak","#ef4444","15%"],["Weak","#f97316","30%"],["Fair","#eab308","50%"],["Strong","#84cc16","75%"],["Very Strong","#00df9a","100%"]],r=levels[Math.min(score,4)];label.textContent=`Strength: ${r[0]}`;label.style.color=r[1];fill.style.background=r[1];fill.style.width=r[2]}
function togglePassword(){if(!passwordInput)return;const show=passwordInput.type==="password";passwordInput.type=show?"text":"password";$("togglePasswordButton").textContent=show?"HIDE":"SHOW"}
function generatePassword(){if(!passwordInput)return;const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*+-_?",values=new Uint32Array(20);if(window.crypto?.getRandomValues){crypto.getRandomValues(values);passwordInput.value=Array.from(values,v=>chars[v%chars.length]).join("")}else passwordInput.value=Array.from({length:20},()=>chars[Math.floor(Math.random()*chars.length)]).join("");passwordInput.type="text";$("togglePasswordButton").textContent="HIDE";checkPassword()}
function clearPassword(){passwordInput.value="";passwordInput.type="password";$("togglePasswordButton").textContent="SHOW";checkPassword()}
const scenarios=[
{subject:"URGENT: Verify Your Account!",sender:"unknown@example-training.test",message:"An unexpected message asks you to verify your account immediately.",suspicious:true,reason:"Urgency and unfamiliar account-verification requests are warning signs. Visit the official website independently."},
{subject:"Monthly Newsletter",sender:"newsletter@example-training.test",message:"A newsletter you knowingly subscribed to arrives as expected.",suspicious:false,reason:"This is an expected communication in the example. Still verify sender details and links."},
{subject:"Unexpected Prize Notification",sender:"prize@example-training.test",message:"A message says you won a prize and asks for personal information.",suspicious:true,reason:"Unexpected prizes and requests for personal information are common social engineering indicators."},
{subject:"Unexpected Password Reset",sender:"support@example-training.test",message:"A message claims your password must be reset even though you made no request.",suspicious:true,reason:"Unexpected reset messages deserve caution. Access your service through its official app or website."},
{subject:"Invoice Attached — Action Required",sender:"billing@unknown-sender.example",message:"An unexpected invoice attachment asks you to enable macros to view the document.",suspicious:true,reason:"Unexpected attachments and requests to enable macros are warning signs. Do not open the file; verify with the sender using a known contact method."},
{subject:"Your scheduled appointment reminder",sender:"appointments@example-training.test",message:"A reminder for an appointment you recognize asks you to check details in the service's official app.",suspicious:false,reason:"The context is expected and it directs you to the official app. Continue to check the sender and avoid unexpected links."}];
let currentEmail=0,score=0,answered=0,alreadyAnswered=false;
function loadEmail(){const e=scenarios[currentEmail];$("emailSubject").textContent=e.subject;$("emailSender").textContent=`Sender: ${e.sender}`;$("emailMessage").textContent=e.message;$("quizResult").textContent="";$("quizScore").textContent=`Scenario ${currentEmail+1} of ${scenarios.length} · Score: ${score} / ${answered}`;alreadyAnswered=false}
function answerQuiz(choice){if(alreadyAnswered)return;alreadyAnswered=true;const e=scenarios[currentEmail],result=$("quizResult");answered++;if(choice===e.suspicious){score++;result.style.color="#00df9a";result.textContent=`Correct! ${e.reason}`}else{result.style.color="#f59e0b";result.textContent=`Not quite. ${e.reason}`}$("quizScore").textContent=`Scenario ${currentEmail+1} of ${scenarios.length} · Score: ${score} / ${answered}`}
function nextEmail(){if(!alreadyAnswered){$("quizResult").style.color="#f59e0b";$("quizResult").textContent="Choose an answer before moving to the next scenario.";return}if(currentEmail===scenarios.length-1){$("quizResult").textContent=`Quiz complete! Final score: ${score} / ${answered}. Select Restart quiz to try again.`;return}currentEmail++;loadEmail()}
function resetQuiz(){currentEmail=0;score=0;answered=0;loadEmail()}
document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>{document.querySelectorAll(".nav-link").forEach(x=>x.classList.remove("active"));link.classList.add("active");toggleSidebar(true)}));
applyTheme(getStored(STORAGE.theme)==="light"?"light":"dark");updateProgress();passwordInput?.addEventListener("input",checkPassword);loadEmail();


// Spring Boot API integration. Password-lab input is never sent to the server.
const API_BASE = "";
const AUTH_TOKEN_KEY = "cybershield-auth-token";
const AUTH_USER_KEY = "cybershield-auth-user";
let authMode = "register";
let signedInUser = null;
function apiHeaders(){const token=localStorage.getItem(AUTH_TOKEN_KEY);return {"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})};}
async function apiRequest(path,options={}){
 const response=await fetch(API_BASE+path,{...options,headers:{...apiHeaders(),...(options.headers||{})}});
 let data={};try{data=await response.json()}catch{}
 if(!response.ok)throw new Error(data.error||"Request failed ("+response.status+").");
 return data;
}
function renderAccount(){
 const title=$("accountTitle"),message=$("accountMessage");
 if(signedInUser){title.textContent="Welcome, "+signedInUser.displayName;message.textContent="Your completed courses are synced to your CyberShield account."; $("accountActions").hidden=true;$("signedInActions").hidden=false;$("accountIdentity").textContent=signedInUser.email;}
 else{title.textContent="Save your learning progress";message.textContent="Create an account or sign in to sync completed courses with the CyberShield server.";$("accountActions").hidden=false;$("signedInActions").hidden=true;}
}
function openAuth(mode){authMode=mode;$("authForm").hidden=false;$("authHeading").textContent=mode==="register"?"Create student account":"Student sign in";$("authSubmit").textContent=mode==="register"?"Create account":"Sign in";$("authName").hidden=mode!=="register";$("authName").required=mode==="register";$("authPassword").autocomplete=mode==="register"?"new-password":"current-password";$("authMessage").textContent="";$("authEmail").focus();}
function closeAuth(){$("authForm").hidden=true;}
async function submitAuth(event){
 event.preventDefault();const msg=$("authMessage");msg.textContent="Connecting...";
 const payload={email:$("authEmail").value.trim(),password:$("authPassword").value,...(authMode==="register"?{displayName:$("authName").value.trim()}: {})};
 try{const result=await apiRequest("/api/auth/"+authMode,{method:"POST",body:JSON.stringify(payload)});
  localStorage.setItem(AUTH_TOKEN_KEY,result.token);signedInUser={displayName:result.displayName,email:result.email};localStorage.setItem(AUTH_USER_KEY,JSON.stringify(signedInUser));
  renderAccount();closeAuth();$("authForm").reset();await syncProgressFromServer();
 }catch(error){msg.textContent=error.message;}
}
async function syncProgressFromServer(){
 if(!localStorage.getItem(AUTH_TOKEN_KEY))return;
 try{const rows=await apiRequest("/api/progress");completed=rows.filter(x=>x.completed).map(x=>x.courseId);setStored(STORAGE.completed,JSON.stringify(completed));updateProgress();}
 catch(error){console.warn("Could not sync course progress:",error.message);}
}
async function logout(){localStorage.removeItem(AUTH_TOKEN_KEY);localStorage.removeItem(AUTH_USER_KEY);signedInUser=null;renderAccount();}
async function completeCurrentLesson(){
 if(!currentLesson||completed.includes(currentLesson))return;
 if(localStorage.getItem(AUTH_TOKEN_KEY)){
  try{await apiRequest("/api/progress/"+currentLesson,{method:"PUT",body:JSON.stringify({completed:true})});}
  catch(error){alert("Could not save progress to your account: "+error.message);return;}
 }
 completed.push(currentLesson);setStored(STORAGE.completed,JSON.stringify(completed));updateProgress();
 const b=$("completeLessonButton");b.textContent="Completed ✓";b.disabled=true;
}
try{signedInUser=JSON.parse(localStorage.getItem(AUTH_USER_KEY)||"null")}catch{signedInUser=null}
renderAccount();if(signedInUser)syncProgressFromServer();
