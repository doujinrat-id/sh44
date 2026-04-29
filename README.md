# DS4 (DualShock 4) Controller Setup for Arch Linux

This guide covers multiple approaches to get your PS4 controller working on Arch Linux.

## Method 1: Kernel Built-in Driver (Recommended)

Modern Linux kernels (5.12+) include native DS4 support via the `hid-playstation` module.

### Check Kernel Version
```bash
uname -r
```

You need kernel 5.12 or newer.

### Load the Module
```bash
sudo modprobe hid-playstation
```

### Make it Persistent
Create a module load configuration:
```bash
echo "hid-playstation" | sudo tee /etc/modules-load.d/hid-playstation.conf
```

### Verify Controller Detection
```bash
lsusb | grep -i "sony"
# or for Bluetooth
lsusb | grep -i "bluetooth"
```

Check input devices:
```bash
cat /proc/bus/input/devices | grep -A 5 -i "playstation"
```

## Method 2: ds4drv (User-space Driver)

If you need more features or have an older kernel:

### Install from AUR
```bash
# Using yay
yay -S ds4drv

# Or using paru
paru -S ds4drv
```

### Start ds4drv
```bash
ds4drv
```

### Auto-start on Boot
Create a systemd service:
```bash
sudo systemctl enable ds4drv.service
sudo systemctl start ds4drv.service
```

## Method 3: DualSense/DS4 with Additional Features

### Install Additional Tools
```bash
# For controller testing and configuration
sudo pacman -S jstest-gtk gtkgamepad

# For Xbox emulation (better game compatibility)
yay -S xpadneo  # Mostly for Xbox, but useful reference
```

## Bluetooth Connection

### Pair via Bluetooth
1. Put controller in pairing mode: Hold **PS** + **Share** buttons until light bar flashes
2. Scan for devices:
```bash
bluetoothctl
scan on
pair XX:XX:XX:XX:XX:XX  # Replace with your controller's MAC
connect XX:XX:XX:XX:XX:XX
trust XX:XX:XX:XX:XX:XX
quit
```

### USB Connection
Simply plug in via USB cable. The kernel should automatically detect it.

## Testing the Controller

### Test with jstest
```bash
jstest /dev/input/js0
```

### Test with evtest
```bash
sudo pacman -S evtest
sudo evtest
# Select your controller from the list
```

## Troubleshooting

### Permission Issues
Add your user to the input group:
```bash
sudo usermod -aG input $USER
```

Log out and back in for changes to take effect.

### Controller Not Detected
Check dmesg:
```bash
dmesg | grep -i "sony\|playstation\|hid"
```

### Reload Modules
```bash
sudo rmmod hid_playstation
sudo modprobe hid_playstation
```

### Blacklist Conflicting Modules
If using ds4drv, blacklist the kernel driver:
```bash
echo "blacklist hid_playstation" | sudo tee /etc/modprobe.d/blacklist-hid-playstation.conf
sudo mkinitcpio -P
sudo reboot
```

## Advanced Configuration

### Custom LED Colors
```bash
# Example: Set LED to blue
echo -ne '\x05\x00\xff\x00\x00' > /dev/hidrawX  # Replace X with your device number
```

### Battery Monitoring
```bash
upower -i /org/freedesktop/UPower/devices/battery_hid_XX_XX_XX_XX_XX_XX
```

## Gaming Compatibility

### Steam
Steam has excellent DS4 support built-in:
1. Open Steam → Settings → Controller → General Controller Settings
2. Enable "PlayStation Configuration Support"

### Non-Steam Games
Use **xboxdrv** for Xbox 360 emulation if games don't recognize DS4:
```bash
yay -S xboxdrv
xboxdrv --silent --type=xbox360 --detach-kernel-driver
```

## Useful Commands Summary

```bash
# Check if module is loaded
lsmod | grep hid_playstation

# List input devices
libinput list-devices

# Monitor controller events
libinput debug-events

# Check battery level (if supported)
cat /sys/class/power_supply/hid-*/capacity
```

## Notes

- The kernel driver is recommended for most users
- ds4drv offers more customization but may conflict with kernel driver
- Some games require Xbox 360 emulation for full compatibility
- Bluetooth may have slightly higher latency than wired connection
