import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://xrjgconxmzfccwzxszic.supabase.co";
const supabaseKey = "sb_publishable_8w2OCdnpBF8_EfbxwUdOoA_cZSDwAm8";
const supabase = createClient(supabaseUrl, supabaseKey);

async function verify() {
  console.log("Checking for 'resolution_image_url' column...");
  const { data, error } = await supabase
    .from("reports")
    .select("resolution_image_url")
    .limit(1);

  if (error) {
    console.log("❌ Error: Column missing or other issue.");
    console.log(error.message);
    console.log("DETAILS: " + JSON.stringify(error, null, 2));
  } else {
    console.log("✅ Column 'resolution_image_url' exists!");
  }

  console.log("\nChecking for 'resolved_at' column...");
  const { data: d2, error: e2 } = await supabase
    .from("reports")
    .select("resolved_at")
    .limit(1);

  if (e2) {
    console.log("❌ Error checking 'resolved_at'.");
    console.log(e2.message);
  } else {
    console.log("✅ Column 'resolved_at' exists!");
  }
}

verify();
