// First of all we need to log/print our canvas to verify it's height and width (boundaries)
console.log(graph)
// Now we set a fixed width and height for the canvas, i.e., 450 (for both) 
graph.width=450
graph.height=450
const Foreground="#00FF00"
const Background="#EEEEEE"

// Now we need to get a 2d context of the canvas, this enables us to render on that canvas 

const ctx=graph.getContext("2d")

// Bring this context to the console as well

console.log(ctx)

// And now to render something on the Context, 
// We use Context.fillRect("x.position","y.position","x.size","y.size")
// Where x represents the horizontal plane and y represents the vertical plane
function clear(){
	ctx.fillStyle = Background
	ctx.fillRect(0,0,graph.width,graph.height)
}

function point({x,y}){
	ctx.fillStyle = Foreground
	const s=7
	ctx.fillRect(x-s/2,y-s/2,s,s)
}

function line(p1,p2){
	ctx.strokeStyle= Foreground;
	ctx.lineWidth = 2.5;
	ctx.beginPath();
	ctx.moveTo(p1.x, p1.y);
	ctx.lineTo(p2.x, p2.y);
	ctx.stroke();
}	

function screen(p){
	// -1..1 ==> 0..2 => 0..1 => 0..w
	return{
		x: (p.x+1)/2*graph.width,
		y: (1-(p.y+1)/2)*graph.height
	}
}

function project({x,y,z}){
	return{
		x: x/z,
		y: y/z
	}
}



function translate_z({x,y,z},dz){
	return{
		x,y,
		z: z+dz
	}
}

function rotate({x,y,z},angle){
	// Formula Used =>
	// x' = x*cos(theta)-y*sin(theta) y' = x*sin(theta)-y*cos(theta)
	// For a better Understanding recommended quick explanation and proof
	//
	// https://www.youtube.com/watch?v=EZufiIwwqFA 
	// - Rotation Matrix Proof by Pen and Paper Science
	//
	//  https://www.youtube.com/watch?v=IG462zbaAvQ 
	// - Vector Components (detailed explanation) by Pen and Paper Science
	 
	// Currently rotating in yz plane
	// The changes to be made for the xz and yz planar rotations are given below

	// Note: if you change the planar Rotation, 
	// don't forget to correct 2nd comment of this function
	
	const c=Math.cos(angle)
	const s=Math.sin(angle)
	// The angle remains the same therefore comment out the current plane,
	// and uncomment the other planar rotation as needed 

	// xy planar rotation =>

	let p = {	
		x: x*c-y*s,
		y: x*s+y*c,
		z
	}

	// xz planar rotation =>

	let q = {	
		x: x*c-z*s,
		y,
		z: x*s+z*c
	}

	// yz planar rotation =>
	
	let r = {	
		x,
		y: y*c-z*s,
		z: y*s+z*c
	}
	// return{
	// 	x: (p.x+q.x)/2,
	// 	y: (p.y+q.y)/2,
	// 	z: z,
	// 	
	// }
	return{
		x:r.x,
		y:r.y,
		z:r.z
	}
}

const vert=[
		{x: 0.25, y: -0.25, z:0.25},
		{x: 0.25, y: 0.25, z:0.25},
		{x: -0.25, y: 0.25, z:0.25},
		{x: -0.25, y: -0.25, z:0.25},

		{x: 0.25, y: -0.25, z: -0.25},
		{x: 0.25, y: 0.25, z: -0.25},
		{x: -0.25, y: 0.25, z: -0.25},
		{x: -0.25, y: -0.25, z: -0.25},
];

const face=[
	[0,1,2,3],
	[4,5,6,7],
	[0,4],
	[1,5],
	[2,6],
	[3,7]
]

const fps=60;
let dz=1;
let angle=0;

function frame(){
	const dt= 1/fps;
	// dz += 1*dt;
	angle += 0.5*Math.PI*dt;
	clear()
	for(const vs of vert){
		point(screen(project(translate_z(rotate(vs,angle),dz))))
	}
	for(const fs of face){
		// for each face =>
		// 0 1 2 3
		// ^
		// looking at current index, we want to connect it to the next vertex, i.e.,
		// 0    1 2 3
		// ^ -> ^
		// and then, the next two vertices, i.e.,
		// 0 1    2 3
		//   ^ -> ^
		// and so on.. until the ending vertice, where then we want it to wrap around to be =>
		// 0 1    2 3
		// ^ <----- ^
		// so,
		// 
		
		for(let i=0;i<fs.length;++i){
			const fst_v=vert[fs[i]];
			// This is the First Vertex
			const scnd_v=vert[fs[(i+1)%fs.length]];
			// This is the Second Vertex
			// we use modular arithmetics so that,
			// if i gets to the last index it will wrap around to the first element 
			// if not accounted for this could lead to buffer overrun

			// these will be lines, so instead of the point()
			// we use line()
			// and the rest of the functions because we need the lines to follow te same logic as the points
			line(screen(project(translate_z(rotate(fst_v,angle),dz))),screen(project(translate_z(rotate(scnd_v,angle),dz))))
		}
	}
	setTimeout(frame, 1000/fps)
}
setTimeout(frame,1000/fps)
// console.log(screen({x: 0, y: 0}))

// Now to set the Style of this point, we use .fillStyle = "color"

// And now let's set the background of the canvas be like a gray color
// And the background would be the size of the entire canvas, i.e., graph.width & graph.height
// And we move that up to before the point Render which is our foreground

