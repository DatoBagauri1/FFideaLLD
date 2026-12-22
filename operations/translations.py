"""English source labels and Georgian equivalents. Never translate machine values."""
from django.utils.translation import override

DEFAULT_LANGUAGE = "ka"
LANGUAGES = ("ka", "en")

KA = {
    # Header, staff and navigation
    "Language": "ენა",
    "Toggle navigation": "მენიუს გახსნა ან დახურვა",
    "Operations dashboard": "მართვის პანელი",
    "Operations": "ოპერაციები",
    "Dashboard": "მთავარი პანელი",
    "Bay dispatcher": "პოსტების მართვა",
    "Appointments": "ჯავშნები",
    "Action log": "მოქმედებების ჟურნალი",
    "Customer tools": "მომხმარებელი",
    "New booking": "ახალი ჯავშანი",
    "Customer portal": "მომხმარებლის პორტალი",
    "System": "სისტემა",
    "Media audit": "მედიის აუდიტი",
    "Architecture": "არქიტექტურა",
    "System online": "სისტემა მუშაობს",
    "Working offline": "ოფლაინ რეჟიმი",
    "Tbilisi Flagship": "თბილისის მთავარი ცენტრი",
    "8 express bays · 17 complex bays": "8 ექსპრესპოსტი · 17 რთული სამუშაოების პოსტი",
    "40 mechanics · 65 staff": "40 მექანიკოსი · სულ 65 თანამშრომელი",
    "Booking hours 09:00–19:00 GET": "ჯავშნის საათები 09:00–19:00 (თბილისის დროით)",
    "Tbilisi local time": "თბილისის დრო",
    "Live": "რეალურ დროში",
    "Offline": "ოფლაინ",
    "Notifications": "შეტყობინებები",
    "Check the dashboard for current alerts.": "მიმდინარე გაფრთხილებები იხილეთ მართვის პანელზე.",
    "View action log": "ჟურნალის ნახვა",
    "Account menu": "ანგარიშის მენიუ",
    "Switch view": "ხედის შეცვლა",
    "Customer": "მომხმარებელი",
    "Workshop": "სახელოსნო",
    "Manager": "მენეჯერი",
    "Center Manager": "ცენტრის მენეჯერი",
    "Mechanic": "მექანიკოსი",
    "Giorgi Beridze": "გიორგი ბერიძე",
    "Local demo": "ლოკალური დემო",
    "Sign out": "გასვლა",
    "Staff sign-in": "თანამშრომლის შესვლა",
    "Username": "მომხმარებლის სახელი",
    "Password": "პაროლი",
    "Sign in": "შესვლა",
    "Book service": "სერვისის დაჯავშნა",
    "Offline · Showing the last loaded view. Record changes on the continuity sheet until service returns.":
        "კავშირი გაწყდა. ეკრანზე ბოლო ჩატვირთული მონაცემებია. კავშირის აღდგენამდე ცვლილებები სარეზერვო ფორმაში ჩაიწერეთ.",
    "Dismiss": "დახურვა",
    # Performance and planning
    "Today": "დღეს",
    "Last {0} days": "ბოლო {0} დღე",
    "Last 7 days": "ბოლო 7 დღე",
    "Last 30 days": "ბოლო 30 დღე",
    "Export report": "ანგარიშის ჩამოტვირთვა",
    "Bay utilization": "პოსტების დატვირთვა",
    "Avg. wait time": "საშუალო ლოდინი",
    "On-time completion": "დროული დასრულება",
    "Upsell conversion": "დამატებითი გაყიდვები",
    "Parts wait time": "ნაწილების ლოდინი",
    "Illustrative baseline trend": "საწყისი მაჩვენებლის სავარაუდო დინამიკა",
    "Target": "მიზანი",
    "Activate flash offer": "აქციის ჩართვა",
    "Activate Off-Peak Flash Offer": "არაპიკის საათებში დროებითი აქციის ჩართვა",
    "Flash offer active": "აქცია აქტიურია",
    "Shift mechanics": "მექანიკოსების გადაყვანა",
    "Shift Mechanics to Express Zone": "მექანიკოსების ექსპრესზონაში გადაყვანა",
    "Notify customers": "შეტყობინების გაგზავნა",
    "Auto-Notify Delayed Customers": "მომხმარებლების ავტომატურად გაფრთხილება დაგვიანებაზე",
    "Audit videos": "ვიდეოების შემოწმება",
    "Open Video Quality Audit Log": "ვიდეოების ხარისხის აუდიტის ჟურნალის გახსნა",
    "Escalate to warehouse": "საწყობის გაფრთხილება",
    "Escalate to Warehouse": "საწყობისთვის დაგვიანების შეტყობინება",
    "Daily load distribution": "დღიური დატვირთვის განაწილება",
    "103 cars/day": "103 ავტომობილი დღეში",
    "2026 baseline": "2026 წლის მონაცემები",
    "Balanced target": "სამიზნე განაწილება",
    "Financial turnaround": "ფინანსური აღდგენა",
    "9.1% margin": "მარჟა 9,1%",
    "EBITDA (GEL)": "EBITDA (₾)",
    "24-month outlook": "24 თვის პროგნოზი",
    "Cars per two hours. Baseline 38, 27, 15, 14, 9. Balanced target 23, 22, 21, 20, 17.":
        "ავტომობილები ყოველ ორ საათში. საწყისი განაწილება 38, 27, 15, 14, 9. სამიზნე განაწილება 23, 22, 21, 20, 17.",
    "EBITDA. 2026 minus 450 thousand, 2027 plus 184 thousand, 2028 plus 892 thousand GEL.":
        "EBITDA ლარებში. 2026 წელს მინუს 450 ათასი, 2027 წელს პლუს 184 ათასი, 2028 წელს პლუს 892 ათასი.",
    "k": " ათ.",
    "1M": "1 მლნ",
    "cars": "ავტომობილი",
    "Days": "დღეები",
    "Visits": "ვიზიტები",
    "Indicator": "მაჩვენებელი",
    "Value": "მნიშვნელობა",
    "Unit": "ერთეული",
    "Alert": "გაფრთხილება",
    "Yes": "დიახ",
    "No": "არა",
    "Window": "დროის მონაკვეთი",
    "Year": "წელი",
    "Live bay overview": "პოსტების მიმდინარე მდგომარეობა",
    "Open dispatcher": "პოსტების მართვა",
    "Express zone": "ექსპრესზონა",
    "Complex zone": "რთული სამუშაოების ზონა",
    "Express": "ექსპრესი",
    "Complex": "რთული სამუშაოები",
    "Express {0}": "ექსპრესპოსტი {0}",
    "Complex {0}": "რთული სამუშაოების პოსტი {0}",
    "Bay": "პოსტი",
    "Available": "თავისუფალი",
    "Occupied": "დაკავებული",
    "occupied": "დაკავებული",
    "available": "თავისუფალი",
    "awaiting check-in": "მიღების მოლოდინში",
    "mechanics": "მექანიკოსი",
    "Booked": "დაჯავშნილია",
    "Check-in": "მიღება",
    "Diagnostics": "დიაგნოსტიკა",
    "In progress": "მუშაობის პროცესში",
    "QC": "ხარისხის კონტროლი",
    "Quality check": "ხარისხის კონტროლი",
    "Ready": "მზადაა",
    "min": "წთ",
    "GEL": "₾",
    "ETA": "დასრულება",
    # Booking
    "Book a service": "სერვისის დაჯავშნა",
    "Vehicle": "ავტომობილი",
    "Service": "სერვისი",
    "Time slot": "დრო",
    "Vehicle & contact details": "ავტომობილი და საკონტაქტო ინფორმაცია",
    "Make and model": "მარკა და მოდელი",
    "Registration plate": "სახელმწიფო ნომერი",
    "Full name": "სახელი და გვარი",
    "Your name": "თქვენი სახელი და გვარი",
    "Mobile number": "მობილურის ნომერი",
    "Your private tracking link opens in the browser. No app required.":
        "პირადი ბმულით სერვისის პროცესს ბრაუზერში დააკვირდებით. აპლიკაციის ჩამოტვირთვა საჭირო არ არის.",
    "Choose a service": "აირჩიეთ სერვისი",
    "Oil & Filters": "ზეთისა და ფილტრების შეცვლა",
    "Tires": "საბურავები",
    "Suspension": "სავალი ნაწილი",
    "Complex Repair": "რთული შეკეთება",
    "Choose a drop-off time": "აირჩიეთ ავტომობილის ჩაბარების დრო",
    "Date": "თარიღი",
    "High demand": "მაღალი დატვირთვა",
    "-10% off-peak discount + free QC": "-10% + უფასო QC",
    "-15% flash offer + free QC": "-15% + უფასო QC",
    "No times left today. Choose another date.": "დღეს თავისუფალი დრო აღარ დარჩა. აირჩიეთ სხვა თარიღი.",
    "Back": "უკან",
    "Continue": "გაგრძელება",
    "Confirm booking": "ჯავშნის დადასტურება",
    "Visit summary": "ვიზიტის შეჯამება",
    "Drop-off": "ჩაბარება",
    "AI ETA estimator": "დასრულების დროის AI პროგნოზი",
    "Checking bay load…": "ვამოწმებთ პოსტების დატვირთვას…",
    "Ready around {0}": "სავარაუდო დასრულება · {0}",
    "Pick a time to estimate completion.": "დასრულების დროის გასაგებად აირჩიეთ ჩაბარების დრო.",
    "{0} min service + {1} min estimated wait": "{0} წთ მომსახურება + დაახლოებით {1} წთ ლოდინი",
    "Off-peak + free QC": "არაპიკის ფასდაკლება + უფასო QC",
    "Total": "სულ",
    "Choose a valid date and time.": "აირჩიეთ სწორი თარიღი და დრო.",
    "Choose a valid service.": "აირჩიეთ სწორი სერვისი.",
    "Could not load the estimate. Select a slot to retry.": "პროგნოზი ვერ ჩაიტვირთა. ხელახლა აირჩიეთ დრო.",
    "Enter a valid phone number.": "მიუთითეთ სწორი ტელეფონის ნომერი.",
    "This field is required.": "შეავსეთ ეს ველი.",
    # Customer portal
    "My service": "ჩემი სერვისი",
    "Copy private link": "პირადი ბმულის კოპირება",
    "Link copied": "ბმული დაკოპირდა",
    "Live status": "მიმდინარე სტატუსი",
    "Inspection report": "შემოწმების ანგარიში",
    "Checkout": "გადახდა",
    "Workshop Restricted — Full Digital Visibility Active":
        "სახელოსნოში შესვლა აკრძალულია — პროცესს სრულად შეგიძლიათ დააკვირდეთ ონლაინ",
    "Service complete": "მომსახურება დასრულდა",
    "Current stage": "მიმდინარე ეტაპი",
    "Ready for pickup": "მზადაა გასაყვანად",
    "Estimated completion": "სავარაუდო დასრულება",
    "Service bay": "სერვისის პოსტი",
    "Awaiting check-in": "მიღების მოლოდინში",
    "Current total": "მიმდინარე თანხა",
    "Your invoice is ready": "ინვოისი მზადაა",
    "Collect your vehicle at reception.": "ავტომობილის გასაყვანად მიმართეთ მიმღებს.",
    "Open pass": "საშვის გახსნა",
    "{0} recommendation awaiting your decision.": "{0} რეკომენდაცია თქვენს გადაწყვეტილებას ელის.",
    "{0} recommendations awaiting your decision.": "{0} რეკომენდაცია თქვენს გადაწყვეტილებას ელის.",
    "All findings reviewed.": "ყველა შედეგი განხილულია.",
    "Findings will appear here after inspection.": "შემოწმების შედეგები აქ გამოჩნდება.",
    "View report": "ანგარიშის ნახვა",
    "{0}h {1} min left": "დარჩა {0} სთ და {1} წთ",
    "{0} min left": "დარჩა {0} წთ",
    "ETA being updated": "დასრულების დრო ზუსტდება",
    "pending": "პასუხის მოლოდინში",
    "Invoice": "ინვოისი",
    "Critical": "კრიტიკული",
    "Recommended": "რეკომენდებული",
    "OK": "ნორმა",
    "Pending": "პასუხის მოლოდინში",
    "Approved": "დადასტურებულია",
    "Deferred": "გადადებულია",
    "Parts": "ნაწილები",
    "Labor": "სამუშაო",
    "Approve": "დადასტურება",
    "Defer": "გადადება",
    "No work needed": "ჩარევა საჭირო არ არის",
    "No findings have been shared yet.": "შემოწმების შედეგები ჯერ არ გამოქვეყნებულა.",
    "Media expired": "შენახვის ვადა ამოიწურა",
    "No media": "ფაილი არ არის",
    "Service invoice": "მომსახურების ინვოისი",
    "Off-peak discount ({0}%) + free QC": "არაპიკის ფასდაკლება ({0}%) + უფასო QC",
    "Paid with {0} · Simulation": "გადახდილია · {0} · სიმულაცია",
    "Simulated checkout. No funds will be transferred.": "გადახდა სიმულირებულია. თანხა არ ჩამოგეჭრებათ.",
    "Checkout opens when the mechanic marks your vehicle ready.": "გადახდა შესაძლებელი იქნება, როცა მექანიკოსი დაადასტურებს სამუშაოს დასრულებას.",
    "Review {0} pending recommendation": "განიხილეთ {0} რეკომენდაცია",
    "Review {0} pending recommendations": "განიხილეთ {0} რეკომენდაცია",
    "Pay with {0}": "გადახდა · {0}",
    "Pickup pass": "ავტომობილის გაყვანის საშვი",
    "Vehicle collected on {0}.": "ავტომობილი გაიყვანეს · {0}.",
    "Pickup QR code": "ავტომობილის გაყვანის QR კოდი",
    "Show this code at reception. It does not grant workshop access.":
        "აჩვენეთ კოდი მიმღებში. ეს კოდი სახელოსნოში შესვლის უფლებას არ გაძლევთ.",
    "Simulate reception scan": "მიმღებში სკანირების სიმულაცია",
    "48-hour follow-up": "ვიზიტიდან 48 საათის შემდეგ",
    "Thank you. Your rating of {0}/10 has been recorded.": "გმადლობთ! თქვენი შეფასება ({0}/10) შენახულია.",
    "How likely are you to recommend MotionCare?": "რამდენად სავარაუდოა, რომ სხვებს MotionCare-ს ურჩევთ?",
    "0 (unlikely) to 10 (very likely)": "0 (არ ვურჩევ) — 10 (აუცილებლად ვურჩევ)",
    "Comments (optional)": "კომენტარი (არასავალდებულო)",
    "Submit feedback": "შეფასების გაგზავნა",
    "Payment unlocks a one-time QR code for reception and a follow-up survey.":
        "გადახდის შემდეგ მიიღებთ ერთჯერად QR კოდს მიმღებისთვის და შეძლებთ სერვისის შეფასებას.",
    "Verify pickup": "საშვის შემოწმება",
    "Reception pickup": "ავტომობილის გადაცემა მიმღებში",
    "{0} GEL paid via {1} (simulation)": "გადახდილია {0} ₾ · {1} (სიმულაცია)",
    "Pass used on {0}.": "საშვი გამოყენებულია · {0}.",
    "Confirm vehicle collected": "ავტომობილის გადაცემის დადასტურება",
}

KA.update({
    # Workshop, queue and inspections
    "Booking queue": "ჯავშნების რიგი",
    "All bays": "ყველა პოსტი",
    "Assign vehicle": "ავტომობილის განთავსება",
    "Assign": "განაწილება",
    "Find a vehicle or plate": "მოდელი ან სახელმწიფო ნომერი",
    "Search vehicles": "ავტომობილის ძიება",
    "All stages": "ყველა ეტაპი",
    "Search": "ძებნა",
    "Scheduled": "დაგეგმილია",
    "Stage": "ეტაპი",
    "Dispatch": "განაწილება",
    "Private link": "პირადი ბმული",
    "Open bay": "თავისუფალი პოსტი",
    "Check in": "მიღება",
    "Portal": "პორტალი",
    "No visits match these filters.": "ამ ფილტრებით ვიზიტი ვერ მოიძებნა.",
    "Customer view": "მომხმარებლის ხედი",
    "Start diagnostics": "დიაგნოსტიკის დაწყება",
    "Start work": "სამუშაოს დაწყება",
    "Start quality check": "ხარისხის შემოწმების დაწყება",
    "Mark ready": "დასრულების დადასტურება",
    "Inspection findings": "შემოწმების შედეგები",
    "Add a finding": "შედეგის დამატება",
    "Photo or video up to {0} MB": "ფოტო ან ვიდეო, მაქს. {0} მბ",
    "Share with customer": "მომხმარებლისთვის გაზიარება",
    "Assign an upcoming visit": "ვიზიტის პოსტზე განაწილება",
    "The next available mechanic in this zone will be assigned at check-in.":
        "მიღებისას ავტომობილს ამ ზონის პირველი თავისუფალი მექანიკოსი მოემსახურება.",
    "No bookings waiting in this zone.": "ამ ზონაში მოლოდინში მყოფი ჯავშნები არ არის.",
    "New findings will appear here.": "ახალი შედეგები აქ გამოჩნდება.",
    "Job completed. Refresh for the current assignment.": "სამუშაო დასრულდა. განაახლეთ გვერდი მიმდინარე დავალების სანახავად.",
    "Title": "სათაური",
    "Severity": "სიმძიმე",
    "Description": "აღწერა",
    "Media": "მედია",
    "Media url": "მედიის ბმული",
    "Part": "ნაწილი",
    "Part cost": "ნაწილის ფასი",
    "Labor cost": "სამუშაოს ფასი",
    "Minutes": "დამატებითი დრო (წთ)",
    "Labor only": "მხოლოდ სამუშაო",
    "Choose file": "ფაილის არჩევა",
    "No file chosen": "ფაილი არჩეული არ არის",
    "{0} ({1} available)": "{0} (მარაგშია {1})",
    "Front brake pads": "წინა სამუხრუჭე ხუნდები",
    "Cabin air filter": "სალონის ჰაერის ფილტრი",
    "Oil filter": "ზეთის ფილტრი",
    "Control arm": "საკიდრის ბერკეტი",
    "All-season tire": "ყველა სეზონის საბურავი",
    "Tire tread": "საბურავის პროტექტორი",
    "Cabin filter replacement": "სალონის ფილტრის შეცვლა",
    "Debris is reducing airflow.": "დაგროვილი ჭუჭყი ჰაერის ნაკადს ამცირებს.",
    "The front pads are worn close to the service limit. Replace both sides before your next trip.":
        "წინა ხუნდები თითქმის დასაშვებ ზღვრამდეა გაცვეთილი. შემდეგ მგზავრობამდე ორივე მხარეს შეცვალეთ.",
    "Dust and leaves are restricting airflow. A fresh filter will improve ventilation.":
        "მტვერი და ფოთლები ჰაერის ნაკადს აფერხებს. ახალი ფილტრი ვენტილაციას გააუმჯობესებს.",
    "Tread depth is within the safe range on all four tires. No action needed.":
        "ოთხივე საბურავის პროტექტორის სიღრმე ნორმაშია. ჩარევა საჭირო არ არის.",
    "Manager actions": "მენეჯერის მოქმედებები",
    "Actions taken from the dashboard will appear here.": "მართვის პანელიდან შესრულებული მოქმედებები აქ გამოჩნდება.",
    "Workshop events": "სახელოსნოს მოვლენები",
    "Messaging, ERP and warehouse delivery are simulated.": "შეტყობინებების გაგზავნა, ERP და საწყობიდან მიწოდება სიმულირებულია.",
    "Center": "ცენტრი",
    "Processed": "დამუშავებულია",
    "No events yet.": "მოვლენები ჯერ არ არის.",
    "Media quality audit": "მედიის ხარისხის აუდიტი",
    "Inspection evidence": "შემოწმების მასალები",
    "Check that the affected part is in focus and the finding explains the proposed work.":
        "შეამოწმეთ, მკაფიოდ ჩანს თუ არა დაზიანებული ნაწილი და განმარტებულია თუ არა სამუშაოს საჭიროება.",
    "No inspections to review.": "განსახილველი მასალები არ არის.",
    # Help, system architecture and the printable outage sheet
    "Architecture & security": "არქიტექტურა და უსაფრთხოება",
    "Workshop access restricted": "სახელოსნოში შესვლა შეზღუდულია",
    "Service data flow": "სერვისის მონაცემთა მიმოცვლა",
    "Booking": "დაჯავშნა",
    "Vehicle & service": "ავტომობილი და სერვისი",
    "Visit": "ვიზიტი",
    "Job": "დავალება",
    "Dispatcher": "დისპეტჩერი",
    "ETA & findings": "დასრულების დრო და შედეგები",
    "Approval": "დადასტურება",
    "ERP / Inventory": "ERP / მარაგები",
    "Reserve parts": "ნაწილების დაჯავშნა",
    "Payments": "გადახდები",
    "Pickup QR": "გაყვანის QR კოდი",
    "The booking form requests a forecast from the REST endpoint": "დაჯავშნის ფორმა პროგნოზს ითხოვს REST მისამართიდან",
    ". The dispatcher shares findings with the customer portal, which posts decisions to the approval endpoint. Django updates inventory and the invoice together. External REST integrations for ERP, SMS and payment providers use local simulations in this demo.":
        ". დისპეტჩერი შედეგებს მომხმარებლის პორტალს უზიარებს. პორტალი გადაწყვეტილებას დასადასტურებლად სერვერს უგზავნის. Django ერთდროულად აახლებს მარაგსა და ინვოისს. დემოში ERP-ის, SMS-ისა და გადახდის პროვაიდერების REST ინტეგრაციები ლოკალურადაა სიმულირებული.",
    "Access and retention": "წვდომა და მონაცემთა შენახვა",
    "Customers": "მომხმარებლები",
    "follow a private link to one vehicle visit. The pickup pass is valid at reception only. Customers never enter the workshop.":
        "პირადი ბმულით მხოლოდ ერთი ვიზიტის ინფორმაციას ხედავენ. საშვი მოქმედებს მხოლოდ მიმღებში. მომხმარებლები სახელოსნოში არ შედიან.",
    "Mechanics": "მექანიკოსები",
    "can see vehicle details and update jobs. Customer names, phones and private links stay off the dispatcher.":
        "ხედავენ ავტომობილის მონაცემებს და აახლებენ სამუშაოს სტატუსს. პოსტების დაფაზე არ ჩანს მომხმარებლის სახელი, ტელეფონი და პირადი ბმული.",
    "Managers": "მენეჯერები",
    "monitor performance, review inspection media and authorize operational changes.":
        "აკვირდებიან მუშაობის მაჩვენებლებს, ამოწმებენ ფოტოებსა და ვიდეოებს და ადასტურებენ საოპერაციო ცვლილებებს.",
    "After 30 days": "30 დღის შემდეგ",
    "media links stop working. Scheduled cleanup deletes uploads and clears external references while retaining the written report.":
        "მედიის ბმულები უქმდება. დაგეგმილი გასუფთავებისას იშლება ატვირთული ფაილები და გარე ბმულები. წერილობითი ანგარიში ინახება.",
    "Offline failover": "მუშაობა კავშირის გაწყვეტისას",
    "First 15 minutes": "პირველი 15 წუთი",
    "· Keep the open board visible with its last loaded data. Mark the outage time. Use the local copy or print the shift sheet and keep it at the desk.":
        "· დატოვეთ დაფა ღია ბოლო ჩატვირთული მონაცემებით. ჩაინიშნეთ გათიშვის დრო. გამოიყენეთ ლოკალური ასლი ან დაბეჭდეთ ცვლის ფორმა და შეინახეთ მიმღებში.",
    "Up to two hours": "ორ საათამდე",
    "· Log the job number, bay, mechanic, stage and time on paper or in the local spreadsheet. Hold new approvals and electronic releases for online verification.":
        "· ფურცელზე ან ლოკალურ ცხრილში ჩაიწერეთ დავალების ნომერი, პოსტი, მექანიკოსი, ეტაპი და დრო. კავშირის აღდგენამდე შეაჩერეთ ახალი დასტურებისა და ელექტრონული საშვების გაცემა.",
    "On recovery": "კავშირის აღდგენის შემდეგ",
    "· A shift lead reconciles changes in time order and verifies all parts and payments before resuming dispatch. Escalate to the center manager at two hours if still offline.":
        "· ცვლის უფროსი ცვლილებებს დროის მიხედვით ადარებს და მუშაობის განახლებამდე ამოწმებს ნაწილებსა და გადახდებს. თუ კავშირი ორ საათში არ აღდგა, აცნობეთ ცენტრის მენეჯერს.",
    "Print continuity sheet": "სარეზერვო ფორმის დაბეჭდვა",
    "Continuity sheet": "სარეზერვო ფორმა",
    "Time": "დრო",
    "Job ID": "დავალების ნომერი",
    "Stage / notes": "ეტაპი / შენიშვნები",
})

KA.update({
    # Errors, confirmations and persisted event descriptions
    "Use a secure HTTPS link.": "გამოიყენეთ უსაფრთხო HTTPS ბმული.",
    "Files must be under {0} MB.": "ფაილის ზომა {0} მბ-ს არ უნდა აღემატებოდეს.",
    "Use a JPEG, PNG or WebP up to 24 megapixels.": "ატვირთეთ JPEG, PNG ან WebP ფორმატის ფოტო, მაქსიმუმ 24 მეგაპიქსელი.",
    "Choose a valid photo or MP4 / WebM video.": "აირჩიეთ გამართული ფოტო ან MP4 / WebM ვიდეო.",
    "Choose a file or a URL.": "აირჩიეთ ფაილი ან მიუთითეთ ბმული.",
    "Choose the stock item to reserve.": "აირჩიეთ დასაჯავშნი ნაწილი მარაგიდან.",
    "OK findings cannot have charges.": "ნორმაში მყოფ ნაწილზე საფასური არ ირიცხება.",
    "Choose a half-hour slot between 09:00 and 18:30.": "აირჩიეთ ნახევარსაათიანი მონაკვეთი 09:00-დან 18:30-მდე.",
    "Select a future time within 60 days.": "აირჩიეთ მომავალი დრო მომდევნო 60 დღის ფარგლებში.",
    "There are no bays configured for this service.": "ამ სერვისისთვის პოსტები არ არის გამოყოფილი.",
    "This slot is full. Try another time.": "ეს დრო დაკავებულია. აირჩიეთ სხვა დრო.",
    "This vehicle already has an overlapping visit.": "ამ ავტომობილს ამ დროს უკვე აქვს ჯავშანი.",
    "Booking confirmed. Private tracking link issued.": "ჯავშანი დადასტურდა. შეიქმნა პირადი ბმული.",
    "Booking confirmed. Save this private link to track your visit.": "ჯავშანი დადასტურდა. შეინახეთ პირადი ბმული ვიზიტის სტატუსის სანახავად.",
    "Assignment changed. Select an open bay in the correct zone.": "განაწილება შეიცვალა. აირჩიეთ თავისუფალი პოსტი შესაბამის ზონაში.",
    "All mechanics in this zone are busy.": "ამ ზონაში ყველა მექანიკოსი დაკავებულია.",
    "The job has changed. Check its current stage.": "დავალება შეიცვალა. გადაამოწმეთ მიმდინარე ეტაპი.",
    "Waiting for the customer to approve or defer the open findings.": "ველოდებით მომხმარებლის გადაწყვეტილებას დარჩენილ რეკომენდაციებზე.",
    "Invalid recommendation.": "რეკომენდაცია არასწორია.",
    "This recommendation is already closed.": "ეს რეკომენდაცია უკვე დახურულია.",
    "Part unavailable. Please contact the service desk or defer this item.": "ნაწილი მარაგში არ არის. დაუკავშირდით მიმღებს ან გადადეთ სამუშაო.",
    "Payment requires a ready vehicle and a valid payment method.": "გადასახდელად საჭიროა დასრულებული სამუშაო და გადახდის მოქმედი მეთოდი.",
    "Simulated payment complete. Pickup pass issued.": "გადახდის სიმულაცია დასრულდა. საშვი გაცემულია.",
    "48-hour follow-up survey reminder.": "შეფასების შეხსენება 48 საათის შემდეგ.",
    "A flash offer is already active.": "დროებითი აქცია უკვე მოქმედებს.",
    "15% off new off-peak bookings for the next two hours, including free QC.": "მომდევნო ორი საათის განმავლობაში არაპიკის საათებში ახალ ჯავშნებზე მოქმედებს 15%-იანი ფასდაკლება და ხარისხის უფასო შემოწმება.",
    "No spare mechanics can move without reducing complex bay coverage.": "მექანიკოსების გადაყვანის შემთხვევაში რთული სამუშაოების ზონას პერსონალი დააკლდება.",
    "Work is taking longer than planned. Follow the tracking link for updates.": "სამუშაო დაგეგმილზე მეტ დროს მოითხოვს. განახლებები იხილეთ პირადი ბმულით.",
    "Opened the inspection media quality audit.": "გაიხსნა შემოწმების მასალების ხარისხის აუდიტი.",
    "Escalated the parts delay to the warehouse queue.": "ნაწილების დაგვიანების შესახებ შეტყობინება საწყობს გადაეცა.",
    "Unknown management action.": "უცნობი მოქმედება.",
    "Bay assignment has changed.": "პოსტზე განაწილება შეიცვალა.",
    "Finding shared with the customer.": "შემოწმების შედეგი მომხმარებელს გაეზიარა.",
    "Select a rating from 0 to 10.": "აირჩიეთ შეფასება 0-დან 10-მდე.",
    "{0} is ready for pickup. Bay {1} is available.": "{0} მზადაა გასაყვანად. პოსტი {1} თავისუფალია.",
    "Moved {0} available mechanics to the express zone.": "ექსპრესზონაში გადავიდა {0} თავისუფალი მექანიკოსი.",
    "Sent {0} simulated delay alerts. Repeat alerts are suppressed for one hour.": "გაიგზავნა {0} სიმულირებული გაფრთხილება დაგვიანებაზე. განმეორებითი შეტყობინებები ერთი საათით შეჩერდა.",
    "Checked in at {0}.": "ავტომობილი მიღებულია · {0}.",
    "Service stage updated to {0}.": "მიმდინარე ეტაპი · {0}.",
    "Reserved one {0}.": "დაჯავშნილია ერთი ერთეული · {0}.",
    "Shared finding · {0}": "გაზიარებული შედეგი · {0}",
    "approved": "დადასტურებულია",
    "deferred": "გადადებულია",
})

KA.update({
    "Help": "დახმარება",
    "More options": "სხვა პარამეტრები",
    "Welcome to MotionCare": "მოგესალმებით MotionCare‑ში",
    "Book an off-peak slot for 10% off, track progress, approve extra work in one click and get a QR pass.":
        "დაჯავშნე ვიზიტი არაპიკის საათებში 10%-იანი ფასდაკლებით, თვალი ადევნე სტატუსს, ერთი დაწკაპებით დაადასტურე დამატებითი სამუშაო და მიიღე QR საშვი.",
    "Manage 25 express and complex bays and advance each job through its stages.":
        "მართე 25 ბოქსი ექსპრეს და კომპლექსურ ზონებში და განაახლე სამუშაოების სტატუსი.",
    "Monitor five live KPIs, act on alerts and see changes in real time.":
        "აკონტროლე 5 ძირითადი მაჩვენებელი (KPI), უპასუხე გაფრთხილებებს და ნახე ცვლილებები რეალურ დროში.",
    "Got it, Start": "გასაგებია, დაწყება",
    "Don't show again": "არ მაჩვენო ხელახლა",
    "Service journey": "მომსახურების ეტაპები",
    "Book": "ჩაწერა",
    "Status": "სტატუსი",
    "Report": "ანგარიში",
    "Choose a slot between 13:00 and 19:00 to see the 10% discount.":
        "აირჩიე დრო 13:00-დან 19:00-მდე და ნახე 10%-იანი ფასდაკლება.",
    "Choose a slot between 13:00 and 19:00 for 15% off during the flash offer.":
        "აქციის პერიოდში აირჩიე დრო 13:00-დან 19:00-მდე და მიიღე 15%-იანი ფასდაკლება.",
    "Open an occupied bay to share a finding or advance the job.":
        "გახსენი დაკავებული ბოქსი და შეცვალე სამუშაოს სტატუსი ან გააზიარე შედეგი.",
    "Choose an action under a flagged KPI to respond to the alert.":
        "სცადე ერთ-ერთი მოქმედება მონიშნული მაჩვენებლის ქვეშ.",
    "Track service performance and respond to alerts.": "აკონტროლე სერვისის მაჩვენებლები და უპასუხე გაფრთხილებებს.",
    "Enter your vehicle details, choose a service and select a time.": "შეიყვანე ავტომობილის მონაცემები, აირჩიე მომსახურება და დრო.",
    "Track your vehicle and see when it will be ready.": "თვალი ადევნე მომსახურების ეტაპებს და ნახე, როდის იქნება ავტომობილი მზად.",
    "Review the findings and choose which work to approve.": "გაეცანი შემოწმების შედეგებს და აირჩიე, რომელ სამუშაოს ადასტურებ.",
    "Review your invoice and pay to unlock your pickup pass.": "გადაამოწმე ინვოისი და გადაიხადე ავტომობილის გასაყვანი საშვის მისაღებად.",
    "Assign vehicles and follow each job from check-in to pickup.": "გაანაწილე ავტომობილები ბოქსებში და აკონტროლე სამუშაოების მიმდინარეობა.",
    "Update the stage and share inspection findings with the customer.": "განაახლე სტატუსი და გაუზიარე მომხმარებელს შემოწმების შედეგები.",
    "Select a booking to check a vehicle into this bay.": "ამ ბოქსში ავტომობილის მისაღებად აირჩიე ჯავშანი.",
    "Find a booking and assign a free bay at check-in.": "მოძებნე ჯავშანი და მიღებისას შეარჩიე თავისუფალი ბოქსი.",
    "Expand an entry to review a decision or workshop update.": "გახსენი ჩანაწერი გადაწყვეტილების ან სამუშაოს დეტალების სანახავად.",
    "Review photos and videos shared with customers.": "შეამოწმე მომხმარებლებისთვის გაზიარებული ფოტოები და ვიდეოები.",
    "See how visit data moves and who can access it.": "ნახე, როგორ მუშავდება ვიზიტის მონაცემები და ვის აქვს მათზე წვდომა.",
    "Integration details": "ინტეგრაციის დეტალები",
    "Sign in to access your workshop or dashboard.": "შედი სისტემაში სახელოსნოს ან მართვის პანელის გასახსნელად.",
    "Verify the vehicle and payment before handing over the keys.": "გასაღების გადაცემამდე გადაამოწმე ავტომობილის მონაცემები და გადახდა.",
})

TRANSLATIONS = {"ka": KA, "en": {key: key for key in KA}}


def language(request):
    selected = request.session.get("lang", DEFAULT_LANGUAGE)
    return selected if selected in LANGUAGES else DEFAULT_LANGUAGE


def translate(key, lang, *args):
    key = str(key)
    label = TRANSLATIONS[lang].get(key, key)
    return label.format(*args) if args else label


def locale_middleware(get_response):
    """Use Django's bundled date formats and built-in validator messages for this request."""
    def middleware(request):
        request.LANGUAGE_CODE = language(request)
        if request.session.get("lang") != request.LANGUAGE_CODE:
            request.session["lang"] = request.LANGUAGE_CODE
        with override(request.LANGUAGE_CODE):
            return get_response(request)
    return middleware


CLIENT_LABELS = {
    "online": "System online", "offline": "Working offline", "live": "Live", "disconnected": "Offline",
    "hours": "{0}h {1} min left", "minutes": "{0} min left", "updating": "ETA being updated",
    "load": "Checking bay load…", "finish": "Ready around {0}", "selectTime": "Pick a time to estimate completion.",
    "duration": "{0} min service + {1} min estimated wait", "currency": "GEL",
    "invalidTime": "Choose a valid date and time.", "failed": "Could not load the estimate. Select a slot to retry.",
    "required": "This field is required.", "phone": "Enter a valid phone number.",
    "copied": "Link copied", "copy": "Copy private link", "noFile": "No file chosen",
    "tooLarge": "Files must be under {0} MB.",
    "baseline": "2026 baseline", "target": "Balanced target", "profit": "EBITDA (GEL)",
    "thousand": "k", "million": "1M", "cars": "cars",
}


def locale_context(request):
    lang = language(request)
    return {"lang": lang, "translations": TRANSLATIONS[lang],
            "client_labels": {key: translate(value, lang) for key, value in CLIENT_LABELS.items()}}


# Existing records keep their canonical text so each reader sees their own language.
_EVENT_FORMATS = (
    "Moved {0} available mechanics to the express zone.",
    "Sent {0} simulated delay alerts. Repeat alerts are suppressed for one hour.",
    "Checked in at {0}.",
    "Service stage updated to {0}.",
    "Reserved one {0}.",
    "Shared finding · {0}",
    "Express {0}", "Complex {0}",
)


def localize_detail(text, lang):
    if lang == "en":
        return text
    if text in KA:
        return KA[text]
    for template in _EVENT_FORMATS:
        prefix, suffix = template.split("{0}")
        if text.startswith(prefix) and text.endswith(suffix):
            value = text[len(prefix):len(text)-len(suffix)]
            if template.startswith("Checked in"):
                value = localize_detail(value, lang)
            return translate(template, lang, translate(value, lang))
    heading, sep, choice = text.rpartition(" · ")
    if choice in ("approved", "deferred"):
        return translate(heading, lang) + sep + translate(choice, lang)
    return text


# Only names from the demo roster have Georgian equivalents.
_DEMO_NAMES = {
    "Nika": "ნიკა", "Luka": "ლუკა", "Ana": "ანა", "Giorgi": "გიორგი", "Mariam": "მარიამ",
    "Davit": "დავით", "Nino": "ნინო", "Irakli": "ირაკლი", "Sandro": "სანდრო", "Saba": "საბა",
    "Lela": "ლელა", "Giga": "გიგა", "Tako": "თაკო", "Levan": "ლევან", "Beka": "ბექა",
    "Vakho": "ვახო", "Shota": "შოთა", "Salome": "სალომე", "Data": "დათო", "Tornike": "თორნიკე",
    "Japaridze": "ჯაფარიძე", "Beridze": "ბერიძე", "Maisuradze": "მაისურაძე", "Lomidze": "ლომიძე",
    "Kapanadze": "კაპანაძე", "Gelashvili": "გელაშვილი", "Tsiklauri": "წიკლაური",
    "Chikovani": "ჩიქოვანი", "Abashidze": "აბაშიძე", "Kvaratskhelia": "კვარაცხელია",
    "Kalandadze": "კალანდაძე", "Tsereteli": "წერეთელი",
}


def mechanic_name(value, lang):
    if not value:
        return translate("Awaiting check-in", lang)
    name = str(value)
    words = name.split()
    if lang == "ka" and len(words) == 2 and all(word in _DEMO_NAMES for word in words):
        return " ".join(_DEMO_NAMES[word] for word in words)
    return name
