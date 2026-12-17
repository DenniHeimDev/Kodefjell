import {q,fn,whole} from './course.js';

export const sections = ['Fundamentals and loops','Decisions, arrays and functions',
  'Structures, strings and pointers','Files, macros and bits'];

// Chapter and points for each position are shared by all papers.
const layout = [[0,8],[1,8],[2,9],[3,5.5],[4,6],[5,5.5],[5,8],
  [6,6],[7,8],[6,5],[8,6],[9,10],[10,8],[11,7]];
const program=(title,prompt,hint,body,tests,pre='',extra={})=>
  whole(title,prompt,'',hint,pre,body,tests,extra);
const arrayTask=(title,prompt,hint,body,tests)=>fn(title,
  prompt+' The array has n elements. Indices start at zero.','',hint,'int find(const int a[], int n, int x)',body,
  'int n,x,a[12];\nscanf("%d %d",&n,&x);\nfor(int i=0;i<n;i++) scanf("%d",&a[i]);\nprintf("%d",find(a,n,x));',tests);
const recordTask=(title,prompt,hint,type,fields,body,tests)=>fn(title,prompt,'',hint,
  'int measure(struct '+type+' v)',body,
  'struct '+type+' v;\nscanf("%d %d",&v.'+fields[0]+',&v.'+fields[1]+');\nprintf("%d",measure(v));',
  tests,{prefix:'struct '+type+' { int '+fields.join(', ')+'; };\n\n'});
const stringTask=(title,prompt,hint,body,tests)=>fn(title,prompt+' Use a null-terminated ASCII string.','',hint,
  'int count(const char s[])',body,'char s[60]="";\nfgets(s,60,stdin);\nprintf("%d",count(s));',tests);
const pointerTask=(title,prompt,hint,body,tests)=>fn(title,prompt,'',hint,'void update(int *x)',body,
  'int n;\nscanf("%d",&n);\nupdate(&n);\nprintf("%d",n);',tests);
const fileTask=(title,prompt,hint,body,tests)=>program(title,prompt+
  ' Print error if tur.txt is missing. Use fclose to close the file if it opened.',hint,
  'FILE *f=fopen("tur.txt","r");\nif(!f){ puts("error"); return 0; }\n'+body,
  [...tests.map(([file,out])=>({file,out:String(out)})),{out:'error'}],'',{files:true,need:'fclose'});
const bitTask=(title,prompt,hint,body,tests)=>fn(title,prompt+' Bit 0 is the least significant bit.','',hint,
  'unsigned bits(unsigned x)',body,'unsigned x;\nscanf("%u",&x);\nprintf("%u",bits(x));',tests);

const A = [
  q('The build process','In which order do these steps occur when building a C program?',
    ['Linking, compilation, preprocessing','Compilation, preprocessing, linking','Preprocessing, compilation, linking','Preprocessing, linking, compilation'],2,
    'The preprocessor handles directives first. Compilation and assembly produce object files. The linker combines them with libraries.'),
  q('Expressions in C','What does this code print?',['4 3.5','4 3.0','3 3.5','3 4.0'],0,
    'Prefix increment changes a before assignment. The double operand 7.0 makes the division floating point.',
    'int a = 3;\nint b = ++a;\nprintf("%d %.1f", b, 7.0 / 2);'),
  program('Multiples of three','Read an integer n from 0 to 500. Use a loop to print the sum of the positive multiples of 3 up to and including n.',
    'Start at 3 and increase the counter by 3 each time.',
    'int n, sum=0;\nscanf("%d",&n);\nfor(int i=3;i<=n;i+=3) sum+=i;\nprintf("%d",sum);',[[8,9],[3,3],[0,0],[30,165],[50,408]]),
  program('Trail access','Read age and an accompanying adult flag (0 or 1). Print yes if age is at least 16, or at least 12 with an adult. Otherwise print no.',
    'Group the two conditions that must both be true.',
    'int age,adult;\nscanf("%d %d",&age,&adult);\nputs(age>=16 || (age>=12 && adult==1) ? "yes" : "no");',
    [['12 1','yes'],['11 1','no'],['14 0','no'],['16 0','yes'],['20 1','yes']]),
  program('Main diagonal','Read nine integers row by row into a 3 × 3 matrix. Print the sum of the diagonal from top left to bottom right.',
    'The row and column indices are equal on this diagonal.',
    'for(int i=0;i<3;i++)\n    for(int j=0;j<3;j++) scanf("%d",&a[i][j]);\nprintf("%d",a[0][0]+a[1][1]+a[2][2]);',
    [['1 2 3 4 5 6 7 8 9',15],['-1 9 10 0 -2 7 8 -4 1',-2],['0 1 2 3 0 4 5 6 0',0]],'int a[3][3];\n'),
  q('Return type','Which statement describes this function?',
    ['It returns a double','It requires two arguments','It can only be called once','It takes a double and returns no value'],3,
    'The return type void means the function does not return a value.','void record(double distance);'),
  arrayTask('First match','Return the index of the first occurrence of x in a, or -1 if absent.',
    'Return immediately on the first match.','for(int i=0;i<n;i++)\n    if(a[i]==x) return i;\nreturn -1;',
    [['4 5 2 5 5 3',1],['2 3 3 4',0],['3 2 1 5 3',-1],['0 1',-1],['3 9 2 4 9',2]]),
  recordTask('Stock value','Return the total price given a quantity and a unit price.',
    'Multiply the two fields.','Item',['quantity','price'],'return v.quantity*v.price;',[['5 8',40],['0 4',0],['11 17',187]]),
  stringTask('Decimal digits','Return the number of decimal digits in s without using library functions.',
    'Check both ends of the digit range.',"int n=0;\nfor(int i=0;s[i];i++)\n    if(s[i]>='0' && s[i]<='9') n++;\nreturn n;",
    [['Peak19',2],['A 009 B2',4],['',0],['Hello!',0],['9',1]]),
  q('Array of structures','What does this code print?',['Hi','Low','i','o'],2,
    'r[1] selects the second structure. name[1] selects the second character of Hi.',
    'struct Route { char name[8]; };\nstruct Route r[2] = {{"Low"},{"Hi"}};\nprintf("%c", r[1].name[1]);'),
  pointerTask('Clamp a value','Set the integer pointed to by x to 0 if negative, or to 100 if greater than 100. Otherwise leave it unchanged.',
    'Write through *x when a limit is exceeded.','if(*x<0) *x=0;\nif(*x>100) *x=100;',[[-9,0],[0,0],[62,62],[100,100],[105,100]]),
  fileTask('Total readings','Print the sum of all integers in tur.txt. An empty file gives 0.',
    'Each successful fscanf call assigns one integer.',
    'int x,sum=0;\nwhile(fscanf(f,"%d",&x)==1) sum+=x;\nfclose(f);\nprintf("%d",sum);',[['9 12\n-1',20],['',0],['-2 4 -7 3 1',-1]]),
  q('Macro expansion','What is the value of n?',['11','14','10','16'],0,
    'Expansion gives 3 + 4 * 2. Multiplication takes precedence over addition. Use ((x) * 2) to protect the argument.',
    '#define DOUBLE(x) x * 2\nint n = DOUBLE(3 + 4);'),
  bitTask('Extract a field','Return bits 2, 3 and 4 of x as a number from 0 to 7.',
    'Shift right by two and mask the three lowest bits.','return (x >> 2) & 7u;',[[20,5],[255,7],[32,0],[9,2],[53,5]])
];
A[8].ban='isdigit';

const B = [
  q('Linker errors','A program calls a declared function, but its definition is missing from every object file and library. Which stage normally reports the unresolved reference?',
    ['Preprocessing','Linking','Running the program','Reading standard input'],1,
    'The declaration lets the compiler check the call. The linker must locate the definition.'),
  q('Integer division','What does this code print?',['3.5 1','3.0 0','3.5 0','3.0 1'],3,
    'Both operands of / are integers, so the quotient is 3 before conversion to double. The remainder is 1.',
    'int x = 7;\ndouble y = x / 2;\nprintf("%.1f %d", y, x % 2);'),
  program('Even readings','Read n (0 to 100), followed by n integers. Use a loop to count and print how many are even. Include zero and negative even numbers.',
    'An even number has remainder zero when divided by two.',
    'int n,x,count=0;\nscanf("%d",&n);\nfor(int i=0;i<n;i++) {\n    scanf("%d",&x);\n    if(x%2==0) count++;\n}\nprintf("%d",count);',
    [['5 1 2 -4 0 9',3],['0',0],['3 -3 7 9',0],['4 2 2 4 -6',4],['1 0',1]]),
  program('Postage','Read a positive weight in grams and an express flag (0 or 1). The base fee is 4 up to 100 g, 7 up to 500 g and 12 above 500 g. Add 5 for express delivery. Print the total fee.',
    'Choose a base fee first, then apply the express fee.',
    'int w,e;\nscanf("%d %d",&w,&e);\nint fee=w<=100?4:w<=500?7:12;\nprintf("%d",fee+5*e);',
    [['120 1',12],['100 0',4],['101 0',7],['500 1',12],['501 0',12],['1 1',9],['600 1',17]]),
  program('Reverse order','Read six integers into an array. Print them in reverse order on one line, separated by spaces.',
    'The last valid index is 5.',
    'for(int i=0;i<6;i++) scanf("%d",&a[i]);\nfor(int i=5;i>=0;i--) printf("%d ",a[i]);',
    [['1 3 5 7 9 2','2 9 7 5 3 1'],['0 -1 -2 -3 0 1','1 0 -3 -2 -1 0'],['2 2 3 3 2 2','2 2 3 3 2 2']],'int a[6];\n'),
  q('Passing arguments','What does this code print?',['5 7','7 7','5 5','7 5'],0,
    'The parameter is a copy. The function returns the modified copy while a keeps its original value.',
    'int add(int x) { return x + 2; }\nint main(void) {\n    int a = 5;\n    printf("%d %d", a, add(a));\n}'),
  arrayTask('Last match','Return the index of the last occurrence of x in a, or -1 if absent.',
    'Search backwards from n - 1.','for(int i=n-1;i>=0;i--)\n    if(a[i]==x) return i;\nreturn -1;',
    [['5 3 3 1 3 3 2',3],['1 4 4',0],['0 3',-1],['3 5 1 2 4',-1],['4 2 2 2 2 2',3]]),
  recordTask('Elapsed minutes','Convert a duration in hours and minutes to total minutes.',
    'Each hour contributes 60 minutes.','Duration',['hours','minutes'],'return v.hours*60+v.minutes;',[['2 15',135],['0 45',45],['12 0',720],['0 0',0]]),
  stringTask('Uppercase letters','Return the number of uppercase English letters in s.',
    'Compare each character with A and Z.',"int n=0;\nfor(int i=0;s[i];i++)\n    if(s[i]>='A' && s[i]<='Z') n++;\nreturn n;",
    [['Ice 2Go',2],['AZaz',2],['',0],['abc!',0],['ABC XYZ',6],['@A[Z',2]]),
  q('Copying structures','What does this code print?',['8 8','3 3','8 3','3 8'],3,
    'Assignment copies the integer field. Changing b.x leaves a.x unchanged.',
    'struct Point { int x; };\nstruct Point a = {3};\nstruct Point b = a;\nb.x += 5;\nprintf("%d %d", a.x, b.x);'),
  pointerTask('Round up to even','If the integer pointed to by x is odd, increase it by one. Leave even values unchanged. Inputs are between -1000 and 1000.',
    'Negative odd values can have a negative remainder.','if(*x%2!=0) (*x)++;',[[7,8],[-5,-4],[0,0],[8,8],[-2,-2]]),
  fileTask('Negative readings','Print the number of negative integers in tur.txt. An empty file gives 0.',
    'Count only values strictly below zero.',
    'int x,n=0;\nwhile(fscanf(f,"%d",&x)==1) if(x<0) n++;\nfclose(f);\nprintf("%d",n);',[['3 -2\n-4 0',2],['',0],['1 0 9',0],['-1 -1 -1',3]]),
  q('Conditional compilation','What is the value of limit?',['2','4','8','16'],2,
    'The preprocessor selects the first branch because LEVEL is at least 2.',
    '#define LEVEL 2\n#if LEVEL >= 2\nint limit = 8;\n#else\nint limit = 4;\n#endif'),
  bitTask('Clear a flag','Return x with bit 3 cleared. Preserve all other bits.',
    'AND with the complement of a one-bit mask.','return x & ~(1u << 3);',[[15,7],[8,0],[7,7],[255,247],[264,256]])
];

const C = [
  q('Compiler diagnostics','Which error must a C17 compiler diagnose when translating a source file?',
    ['An incorrect formula for area','A missing input file at run time','A loop that never stops','A missing semicolon after a return expression'],3,
    'A missing semicolon violates the syntax of a return statement. The other issues can occur in valid C programs.'),
  q('Postfix increment','What does this code print?',['6 2','7 2','7 3','6 3'],1,
    'The postfix operator yields 6 before incrementing x. Integer division gives 2.',
    'int x = 6;\nint y = x++ / 3;\nprintf("%d %d", x, y);'),
  program('Digit sum','Read an integer from 0 to 999999. Use a loop to print the sum of its decimal digits.',
    'Use remainder to extract a digit and integer division to discard it.',
    'int n,sum=0;\nscanf("%d",&n);\nwhile(n>0) {\n    sum+=n%10;\n    n/=10;\n}\nprintf("%d",sum);',
    [[2048,14],[0,0],[9,9],[999999,54],[100001,2]]),
  program('Triangle type','Read three positive integer side lengths, each at most 1000. Print invalid if they cannot form a triangle, equal if all three are equal, or valid otherwise.',
    'Each pair must sum to more than the remaining side.',
    'int a,b,c;\nscanf("%d %d %d",&a,&b,&c);\nif(a+b<=c || a+c<=b || b+c<=a) puts("invalid");\nelse puts(a==b && b==c ? "equal" : "valid");',
    [['3 4 5','valid'],['2 2 2','equal'],['1 2 3','invalid'],['8 2 3','invalid'],['2 7 3','invalid'],['4 4 5','valid']]),
  program('Column totals','Read six integers row by row into a 2 × 3 matrix. Print the three column sums from left to right on one line, separated by spaces.',
    'Add the two entries with the same column index.',
    'for(int i=0;i<2;i++)\n    for(int j=0;j<3;j++) scanf("%d",&a[i][j]);\nfor(int j=0;j<3;j++) printf("%d ",a[0][j]+a[1][j]);',
    [['1 2 3 4 5 6','5 7 9'],['-1 0 7 1 -2 -4','0 -2 3'],['0 0 0 0 0 0','0 0 0']],'int a[2][3];\n'),
  q('Function prototypes','Which call matches the declared parameter types without any conversions?',
    ['scale(2.0, 3.0)','scale(2)','scale(2, 3.0)','scale(2.0, 3)'],2,
    'The first parameter is an int and the second is a double. An unsuffixed floating constant has type double.',
    'double scale(int count, double factor);'),
  arrayTask('Above a threshold','Return the number of elements in a that are strictly greater than x.',
    'Increment the count only for a strict comparison.','int total=0;\nfor(int i=0;i<n;i++)\n    if(a[i]>x) total++;\nreturn total;',
    [['5 3 1 4 3 9 3',2],['0 1',0],['3 -2 -1 0 1',3],['2 7 7 7',0],['3 5 0 0 8',1]]),
  recordTask('Fence length','Return the perimeter of a rectangle given its width and height.',
    'Each dimension occurs twice.','Rectangle',['width','height'],'return 2*(v.width+v.height);',[['5 3',16],['1 1',4],['10 2',24]]),
  stringTask('Word starts','Count words in s. A word is a maximal run of characters other than spaces, tabs and newlines.',
    'Count transitions from a separator to a non-separator.',
    "int n=0,inside=0;\nfor(int i=0;s[i];i++) {\n    int space=s[i]==' ' || s[i]=='\\t' || s[i]=='\\n';\n    if(!inside && !space) n++;\n    inside=!space;\n}\nreturn n;",
    [['red blue green',3],['  one   two  ',2],['',0],['  \t\n',0],['a\tb c\n',3],['Ice-9',1]]),
  q('Nested structures','What does this code print?',['7','2','9','5'],0,
    'The member end is the second point, whose y coordinate is 7.',
    'struct Point { int x, y; };\nstruct Line { struct Point start, end; };\nstruct Line line = {{2, 9}, {5, 7}};\nprintf("%d", line.end.y);'),
  pointerTask('Absolute value','Replace the integer pointed to by x with its absolute value. Inputs are between -1000 and 1000.',
    'Negate only negative values.','if(*x<0) *x=-*x;',[[-17,17],[0,0],[5,5],[-1,1],[1000,1000]]),
  fileTask('Largest reading','Print the greatest integer in tur.txt. Print empty if the file is empty.',
    'Read the first integer separately so a negative maximum is handled correctly.',
    'int x,best;\nif(fscanf(f,"%d",&best)!=1) puts("empty");\nelse {\n    while(fscanf(f,"%d",&x)==1) if(x>best) best=x;\n    printf("%d",best);\n}\nfclose(f);',
    [['4 9\n2 7',9],['','empty'],['-8 -2 -9',-2],['0',0],['5 4 3',5],['1 2 8',8]]),
  q('Macro arguments','What is the value of n?',['10','13','25','49'],2,
    'Each occurrence of the argument is parenthesized, so the expansion multiplies 5 by 5.',
    '#define SQUARE(x) ((x) * (x))\nint n = SQUARE(2 + 3);'),
  bitTask('Swap two bits','Exchange bits 0 and 1 of x. Preserve all higher bits and return the result.',
    'Clear both low bits, then put each one back in the other position.',
    'return (x & ~3u) | ((x & 1u)<<1) | ((x & 2u)>>1);',[[5,6],[2,1],[3,3],[0,0],[254,253],[129,130]])
];

export const exams=[A,B,C].map(paper=>paper.map((task,index)=>{
  const [ch,points]=layout[index];
  const item={...task,ch,points,index,id:'e'+index,exam:true};
  if(item.starter)item.starter=item.starter.replace('// Skriv koden din her','// Write your code here');
  return item;
}));

// Keep the original student source intact when grading a draft from v1.0.1.
// Only the test harness needs the previous function and field names.
export function forLegacyDraft(task,source){
  const names={
    e6:{find:'finn'}, e7:{measure:'verdi',Item:'Vare',quantity:'tal',price:'pris'},
    e8:{count:'siffer'}, e10:{update:'avgrens'}, e13:{bits:'felt'}
  }[task.id];
  if(names && new RegExp('\\b'+Object.values(names)[0]+'\\s*\\(').test(source)){
    return {...task,tail:task.tail.replace(/\b\w+\b/g,name=>Object.hasOwn(names,name)?names[name]:name)};
  }
  if(task.id==='e3'||task.id==='e11'){
    return {...task,previousOutput:{yes:'ja',no:'nei',error:'feil'}};
  }
  return task;
}
