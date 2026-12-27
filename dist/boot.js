/* Runs before the page paints: marks that scripts work, and shows the loader once per visit. */
(function(d){d.classList.add('js');try{if(!sessionStorage.getItem('seen')&&localStorage.getItem('motion')!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('loading');sessionStorage.setItem('seen','1')}}catch(e){}})(document.documentElement)
