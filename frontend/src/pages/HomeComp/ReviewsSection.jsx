import React from "react";

const ReviewsSection = () => {
  const reviews = [
    {
      id: 1,
      rating: 66,
      text: "I have been a customer since 2021 and I have never been disappointed! These girls do such an incredible job. I always get compliments from others about my nails. I would give 10 stars if I could! Olya always does my nails and she is so good at it, always providing the best service!",
      author: "Elena Chavdarova",
    },
    {
      id: 2,
      rating: 66,
      text: "I have been a client at Yula's for almost four years now and wouldn't dream of going anywhere else. The best nails in Manchester. I get biab with gel colour and they have never once chipped. The whole team are so friendly and they always make you feel so welcome!",
      author: "Sarah Jane Thoms",
    },
    {
      id: 3,
      rating: 66,
      text: "Anastasia did a wonderful job with my nails! I love them! This is the best nail salon I have been to, they are so nice and give you tea or coffee while you get your nails done. I'm so happy with my nails and will be back again soon!",
      author: "Jessica Hadeshian",
    },
  ];

  return (
    <section className="pb-6 bg-gradient-to-br from-white to-[#F7E9E3]">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 lg:mb-16">
          <h1 className="text-4xl lg:text-5xl font-bold text-[#3D3D3D] mb-4">
            Reviews
          </h1>
          <div className="w-20 h-1 bg-[#C59D5F] mx-auto"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-6 max-w-6xl mx-auto">
          {reviews.map((review, index) => (
            <div
              key={review.id}
              className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 overflow-hidden"
            >
              {review.rating && (
                <div className="bg-[#C59D5F] text-white py-3 px-6 text-center">
                  <span className="text-2xl font-bold">66</span>
                </div>
              )}

              <div className="p-6 lg:p-8">
                <div className="flex items-center mb-4">
                  <div className="flex text-[#C59D5F] text-lg">
                    {"★".repeat(5)}
                  </div>
                </div>

                <p className="text-gray-600 leading-relaxed mb-6 text-sm lg:text-base">
                  {review.text}
                </p>

                <div className="border-t border-gray-100 pt-4">
                  <p className="text-[#3D3D3D] font-semibold text-sm lg:text-base">
                    {review.author}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
