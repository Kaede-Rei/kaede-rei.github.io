/* FatFs R0.15 with a 2 MiB memory disk that holds all writes */
#include "ff.h"
#include "diskio.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>

enum { sector_count = 4096, sector_bytes = 512 };
static BYTE media[sector_count * sector_bytes];
static FATFS volume;
static BYTE work[sector_bytes];
static DSTATUS status = STA_NOINIT;

DSTATUS disk_initialize(BYTE drive)
{
    if (drive == 0) status = 0;
    return disk_status(drive);
}

DSTATUS disk_status(BYTE drive) { return drive == 0 ? status : STA_NOINIT; }

static int valid_region(BYTE drive, LBA_t sector, UINT count)
{
    return drive == 0 && status == 0 && count > 0 &&
           sector < sector_count && count <= sector_count - sector;
}

DRESULT disk_read(BYTE drive, BYTE *buf, LBA_t sector, UINT count)
{
    if (!valid_region(drive, sector, count)) return RES_PARERR;
    memcpy(buf, media + (size_t)sector * sector_bytes, (size_t)count * sector_bytes);
    return RES_OK;
}

DRESULT disk_write(BYTE drive, const BYTE *buf, LBA_t sector, UINT count)
{
    if (!valid_region(drive, sector, count)) return RES_PARERR;
    memcpy(media + (size_t)sector * sector_bytes, buf, (size_t)count * sector_bytes);
    return RES_OK;
}

DRESULT disk_ioctl(BYTE drive, BYTE cmd, void *buf)
{
    if (drive != 0) return RES_PARERR;
    switch (cmd) {
    case CTRL_SYNC: return RES_OK;
    case GET_SECTOR_COUNT: *(LBA_t *)buf = sector_count; return RES_OK;
    case GET_SECTOR_SIZE: *(WORD *)buf = sector_bytes; return RES_OK;
    case GET_BLOCK_SIZE: *(DWORD *)buf = 1; return RES_OK;
    default: return RES_PARERR;
    }
}

int main(void)
{
    const MKFS_PARM format = { .fmt = FM_FAT | FM_SFD };
    const char record[] = "25.0 C\n";
    char result[sizeof record] = {0};
    UINT bytes = 0;
    FIL file;
    assert(f_mkfs("0:", &format, work, sizeof work) == FR_OK);
    assert(f_mount(&volume, "0:", 1) == FR_OK);
    assert(f_open(&file, "0:/LOG.TXT", FA_CREATE_ALWAYS | FA_WRITE) == FR_OK);
    assert(f_write(&file, record, sizeof record - 1, &bytes) == FR_OK && bytes == sizeof record - 1);
    assert(f_close(&file) == FR_OK);
    assert(f_mount(NULL, "0:", 0) == FR_OK && f_mount(&volume, "0:", 1) == FR_OK);
    assert(f_open(&file, "0:/LOG.TXT", FA_READ) == FR_OK);
    assert(f_read(&file, result, sizeof result, &bytes) == FR_OK && bytes == sizeof record - 1);
    assert(f_close(&file) == FR_OK && strcmp(record, result) == 0);
    printf("FatFs remount: %u bytes; contents=%s", (unsigned)bytes, result);
    return 0;
}
