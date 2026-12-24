global.window=global;require('../poker.js');var P=Poker,bad=0;
function t(h,b,x){var r=P.describe(h,b);if(r!==x){bad++;console.log('FAIL',h,b,'|',r,'| want',x);}}
t('AsKc','Kh7d2s','top pair, top kicker');t('KsQc','Kh7d2s','top pair, good kicker');t('Kh3h','Kd8s3c','two pair');
t('9s9c','8h6d2s','an overpair (9s)');t('7s7c','Kh8d2s','a pocket pair below the top two cards');t('AhKh','Qh7h2s','ace high with a nut flush draw');
t('JsTs','9h8d2c','jack high with an open-ended straight draw');t('JsTs','Ah8d9c','jack high with an open-ended straight draw');t('5s4s','Ah2d9c','5 high with a gutshot');
t('Ah5h','6s6hJd','the board pair, ace high with a backdoor flush draw');t('6c5c','6s6hJd','trips');t('JcJd','JhTh6s','a set');t('Ts9s','QhJhTh','bottom pair with an open-ended straight draw');
t('AsJc','6s6hJd','top pair, top kicker');t('8c7c','Ks7d2c','second pair with a backdoor flush draw');t('2h3h','Ks7d2c','bottom pair');t('AhKd','QhJhTh','a straight with a nut flush draw');
t('8h7h','QhJhTh','a flush');t('AhTc','KsQsJsTs2d','a straight');t('QsKs','Kh8d2sKd8c','a full house');t('KsQs','QdKd2s','two pair');t('5c5d','Ks7d2c','a pocket pair below the top two cards');
t('Td9d','AdKs8c7h','10 high with an open-ended straight draw');
if(P.winner('AsKs','QdQc','Qh2s5s8s9d')!==1)bad++,console.log('w1');if(P.winner('AsKd','AcKh','Qh2s5s8s9d')!==0)bad++,console.log('w2');if(P.winner('2c2d','AhKs','3h4c5d9sJh')!==1)bad++,console.log('w3');
if(P.handClass('9sTs')!=='T9s'||P.handClass('AhAd')!=='AA'||P.handClass('2cKd')!=='K2o')bad++;
console.log(bad?bad+' failed':'poker.js ok');
