// The stubs are embedded with `include_dir!`, which can't tell Cargo to watch them.
fn main() {
    println!("cargo:rerun-if-changed=stubs");
}
