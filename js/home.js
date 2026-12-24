(function(){
  var info={1:["Playschool & Daycare","A gentle, play-led start for children from 2 years, with daycare for the same ages.",0],
            2:["Nursery & Daycare","Letters, numbers and art for children from 3 years, with daycare for the same ages.",1],
            3:["Evening Tuition","Mathematics, English and Science for Standards 8, 9 and 10, 6:00 PM to 8:00 PM, Monday to Saturday.",3]};
  var scale={1:.55,2:.8,3:1},count={1:4,2:7,3:10};
  var leaves=document.querySelectorAll('.leaf'),tree=document.getElementById('tree'),res=document.getElementById('result'),progs=document.querySelectorAll('.prog');
  var map={1:[1,3],2:[2,3],3:[4]};
  document.getElementById('ages').addEventListener('change',function(e){
    var v=+e.target.value,i=info[v];
    tree.style.transform='scale('+scale[v]+')';
    leaves.forEach(function(l,k){setTimeout(function(){l.classList.toggle('on',k<count[v])},k*60)});
    res.innerHTML='';var h=document.createElement('h3'),p=document.createElement('p');
    h.textContent=i[0];p.textContent=i[1]+' ';
    var a=document.createElement('a');a.href='#enquire';a.textContent='Enquire about this programme';p.appendChild(a);
    res.appendChild(h);res.appendChild(p);
    progs.forEach(function(c){c.classList.toggle('hl',map[v].indexOf(+c.dataset.s)>-1)});
    document.getElementById('g').selectedIndex=({1:0,2:1,3:3})[v];
  });
  document.getElementById('form').addEventListener('submit',function(e){
    e.preventDefault();
    var n=document.getElementById('n').value.trim(),p=document.getElementById('p').value.replace(/\s/g,'');
    document.getElementById('en').textContent=n?'':'Enter the parent’s name.';
    var good=/^(\+91)?[6-9]\d{9}$/.test(p);
    document.getElementById('ep').textContent=good?'':'Enter a valid 10-digit mobile number.';
    if(!n||!good)return;
    var prog=document.getElementById('g').value,btn=e.target.querySelector('button'),fe=document.getElementById('fe');
    fe.textContent='';btn.disabled=true;btn.textContent='Sending…';
    BP.postJSON('/api/enquiries',{type:'enquiry',name:n,mobile:p,programme:prog}).then(function(){
      document.getElementById('tmsg').textContent='Thank you, '+n+'. A counsellor will connect with you.';
      document.getElementById('form').classList.add('hidden');
      document.getElementById('thanks').classList.remove('hidden');
    },function(err){fe.textContent=err.message;btn.disabled=false;btn.textContent='Send enquiry'});
  });
})();
