import React from "react";

const mediaData = [
  { type: "image", src: "/groups/group1.jpg", link: "https://instagram.com/p/post1" },
  { type: "image", src: "/groups/group2.jpg", link: "https://instagram.com/p/post2" },
  { type: "image", src: "/groups/group3.jpg", link: "https://instagram.com/p/post2" },
  
];

const GroupUs = () => {
  return (
    <div className="w-full bg-[#F7E9E3] py-12">
      <div className="max-w-7xl mx-auto px-4 flex flex-col items-center gap-6">
        {/* Heading */}
        <h2 className="text-3xl font-semibold text-[#3D3D3D] text-center">
          Join Our Group
        </h2>

        {/* Instagram Link */}
        <span className="text-[#3D3D3D] text-center hover:text-[#C59D5F] transition">
          Follow us on{" "}
          <a
            href="https://instagram.com/your_salon"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline"
          >
            Instagram
          </a>
        </span>

        {/* Media Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4  my-6">
          {mediaData.map((item, i) => (
            <a
              key={i}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full overflow-hidden rounded-lg shadow-md transition-transform duration-300 hover:scale-105"
            >
              {item.type === "image" ? (
                <img
                  src={item.src}
                  alt={`media-${i}`}
                  className="w-[300px] h-[300px] bg-contain"
                />
              ) : (
                <video
                  src={item.src}
                  controls
                  className="w-[300px] h-[300px] bg-contain"
                />
              )}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GroupUs;