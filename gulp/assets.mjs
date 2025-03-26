import gulp from 'gulp';
import gsvgstore from 'gulp-svgstore';
import rename from 'gulp-rename';

export function copy(src, dest) {
  return function copy() {
    return gulp.src(src).pipe(gulp.dest(dest));
  };
}

export function svgStore({ src, dest }) {
  return function svgStore() {
    return gulp
      .src(src.basePath + src.svgicons)
      .pipe(gsvgstore())
      .pipe(
        rename({
          basename: 'svgicons',
        }),
      )
      .pipe(gulp.dest(src.basePath + dest.images));
  };
}

export function copyAssets({ src, dest }) {
  let tasks = [];

  // Fonts
  if (src.fonts) {
    tasks.push(copy(src.basePath + src.fonts, dest.basePath + dest.fonts));
  }

  // Images
  if (src.images) {
    tasks.push(copy(src.basePath + src.images, dest.basePath + dest.images));
  }

  tasks = tasks.filter(Boolean);

  return gulp.parallel.apply(null, tasks);
}

export function watchAssets({ src, dest }) {
  return function watchAssets() {
    // Fonts
    if (src.fonts) {
      gulp.watch(
        src.basePath + src.fonts,
        { awaitWriteFinish: true },
        copy(src.basePath + src.fonts, dest.basePath + dest.fonts),
      );
    }

    // Images
    if (src.images) {
      gulp.watch(
        src.basePath + src.images,
        { awaitWriteFinish: true },
        copy(src.basePath + src.images, dest.basePath + dest.images),
      );
    }

    if (src.svgicons) {
      watchSvgs({ src, dest })();
    }
  };
}

export function watchSvgs({ src, dest }) {
  return function watchSvgs() {
    gulp.watch(
      src.basePath + src.svgicons,
      { awaitWriteFinish: true },
      gulp.series(
        svgStore({ src, dest }),
        // copy(src.basePath + src.images, dest.basePath + dest.images),
      ),
    );
  };
}
