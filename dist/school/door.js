// Keep links from the earlier city build compatible, including already-open tabs.
const query=new URLSearchParams(location.search);
if(query.has('plek'))location.replace('./mijn-school.html?'+query.toString());
